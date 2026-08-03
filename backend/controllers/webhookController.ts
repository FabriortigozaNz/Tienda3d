import { Request, Response } from "express";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { Order } from "../models/Order";
import { Product } from "../models/ProductModel";
import { enviarEmailConfirmacion } from "../utils/emailService";

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
});

export const handleWebhook = async (req: Request, res: Response): Promise<any> => {
  try {
    console.log("🔔 Notificación recibida de Mercado Pago:", req.body);

    if (
      req.body.type === "payment" ||
      req.body.action?.includes("payment")
    ) {
      const paymentId = req.body.data.id;

      const payment = new Payment(client);
      const paymentInfo = await payment.get({ id: paymentId });

      const status = paymentInfo.status;
      const externalReference = paymentInfo.external_reference;

      console.log("💳 Estado del pago:", status);
      console.log("🔗 External Reference:", externalReference);

      const order = await Order.findOne({ externalReference });

      if (!order) {
        console.warn(`No se encontró ninguna orden con la referencia: ${externalReference}`);
        return res.sendStatus(200);
      }

      const esAprobacionNueva = status === "approved" && order.paymentStatus !== "approved";

      if (esAprobacionNueva) {
        // 🔧 Mercado Pago puede reenviar la misma notificación más de una vez.
        // Este findOneAndUpdate es atómico: si dos notificaciones llegan casi
        // juntas, solo una va a encontrar la orden todavía "no aprobada" y
        // ganar la transición. La otra recibe null y no hace nada más.
        const ordenReclamada = await Order.findOneAndUpdate(
          { externalReference, paymentStatus: { $ne: "approved" } },
          { paymentStatus: status, paymentId: String(paymentInfo.id) },
          { new: true }
        );

        if (ordenReclamada) {
          console.log(`✅ Pago aprobado. Descontando stock para la orden: ${ordenReclamada._id}`);

          for (const item of ordenReclamada.items) {
            await Product.findByIdAndUpdate(
              item.product,
              { $inc: { stock: -item.quantity } }
            );
          }

          try {
            await enviarEmailConfirmacion(ordenReclamada);
            console.log(`📧 Email de confirmación enviado con éxito a ${ordenReclamada.email}`);
          } catch (mailError) {
            // Un try/catch interno evita que un fallo en el mail rompa el flujo de la BD
            console.error("❌ Error al enviar el email de confirmación:", mailError);
          }
        } else {
          console.log(`ℹ️ La orden con referencia ${externalReference} ya estaba aprobada (notificación duplicada de Mercado Pago, se ignora).`);
        }
      } else {
        // Cambios de estado que no son "recién aprobado" (pending, rejected,
        // cancelled, o un "approved" repetido): se actualizan sin tocar stock.
        order.paymentStatus = status as any;
        order.paymentId = String(paymentInfo.id);
        await order.save();
        console.log(`Orden ${order._id} actualizada con estado: ${status}`);
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error("Error en el webhook:", error);
    res.sendStatus(500);
  }
};