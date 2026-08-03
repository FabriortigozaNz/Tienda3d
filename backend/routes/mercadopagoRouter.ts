import { Router, Request, Response } from "express";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { Order } from "../models/Order";

const router = Router();

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
});

router.post("/create-preference", async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;
    console.log("📦 orderId recibido:", orderId);

    const order = await Order.findById(orderId);

    if (!order) {
      console.log("❌ Orden no encontrada en la base de datos");
      return res.status(404).json({ message: "Orden no encontrada" });
    }

    console.log("✅ Orden encontrada:", order);

    // ✅ Mapear los productos al formato requerido por Mercado Pago
    const items = order.items.map((item) => ({
      id: item.product.toString(),
      title: item.name,
      quantity: Number(item.quantity),
      unit_price: Number(item.price),
      currency_id: "ARS",
    }));

    // 🔧 Antes el envío nunca se sumaba acá: Mercado Pago cobraba solo el
    // subtotal de productos, aunque order.totalAmount ya incluyera el envío.
    const shippingPrice = Number(order.shipping?.shippingPrice) || 0;
    if (shippingPrice > 0) {
      items.push({
        id: "shipping",
        title: "Costo de envío",
        quantity: 1,
        unit_price: shippingPrice,
        currency_id: "ARS",
      });
    }

    // 🔧 Red de seguridad: si en el futuro se rompe esta suma de nuevo
    // (ej. alguien agrega un descuento y se olvida de este archivo),
    // esto lo va a dejar bien visible en los logs en vez de fallar en silencio.
    const itemsTotal = items.reduce((acc, i) => acc + i.unit_price * i.quantity, 0);
    if (Math.abs(itemsTotal - order.totalAmount) > 0.01) {
      console.warn(
        `⚠️ El total de items enviados a Mercado Pago ($${itemsTotal}) no coincide con order.totalAmount ($${order.totalAmount}) para la orden ${order._id}`
      );
    }

    const preference = new Preference(client);

    const result = await preference.create({
      body: {
        items,
        external_reference: order.externalReference,
        notification_url: process.env.MP_NOTIFICATION_URL || "https://prologue-thesaurus-ethics.ngrok-free.dev/api/mp/webhook",
        back_urls: {
          success: "http://localhost:3001/payment-success",
          failure: "http://localhost:3001/payment-failure",
          pending: "http://localhost:3001/payment-pending",
        },
        
        auto_return: "approved",
      },
    });
    console.log("✅ Preferencia creada:", result.id);

    res.json({
      id: result.id,
      init_point: result.init_point,
    });
  } catch (error: any) {
    console.error("🔥 Error detallado al crear la preferencia:", error);
    console.error("📌 Mensaje:", error.message);

    res.status(500).json({
      message: "Error al crear la preferencia",
      error: error.message,
    });
  }
});

export { router as mercadopagoRouter };