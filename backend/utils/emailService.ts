import nodemailer from "nodemailer";

// Configuración del transporte de Nodemailer
// Para producción podés usar Resend, Brevo o una cuenta de Gmail (con contraseña de aplicación)
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: Number(process.env.EMAIL_PORT) || 465,
  secure: true, // true para el puerto 465
  auth: {
    user: process.env.EMAIL_USER, // Tu correo corporativo o de Gmail
    pass: process.env.EMAIL_PASS, // Tu contraseña de aplicación (no tu contraseña real)
  },
});

export const enviarEmailConfirmacion = async (order: any) => {
  // Mapeamos los items para armar una lista HTML limpia
  const listaProductosHTML = order.items
    .map(
      (item: any) => `
      <li>
        <strong>${item.name}</strong> x ${item.quantity} - $${item.price * item.quantity}
      </li>
    `
    )
    .join("");

  // Estructura del correo
  const mailOptions = {
    from: `"Tu Tienda 3D " <${process.env.EMAIL_USER}>`,
    to: order.email, // El email que guardamos en la orden
    subject: `¡Gracias por tu compra! Orden #${order._id.toString().slice(-6)}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee;">
        <h2 style="color: #4CAF50; text-align: center;">¡Tu pago fue aprobado con éxito! 🎉</h2>
        <p>Hola <strong>${order.shipping?.nombre || "Cliente"}</strong>,</p>
        <p>Muchísimas gracias por tu compra. Ya estamos preparando tus productos impresos en 3D.</p>
        
        <hr style="border: none; border-top: 1px solid #eee;" />
        
        <h3>Resumen de tu pedido:</h3>
        <ul>
          ${listaProductosHTML}
        </ul>
        
        <p style="font-size: 16px;"><strong>Total abonado: $${order.totalAmount}</strong></p>
        
        <hr style="border: none; border-top: 1px solid #eee;" />
        
        <h3>Datos de Entrega:</h3>
        <p>
          <strong>Tipo de envío:</strong> ${order.shipping?.tipoEnvio === "domicilio" ? "Envío a domicilio" : "Retiro en sucursal"}<br>
          ${
            order.shipping?.tipoEnvio === "domicilio"
              ? `<strong>Dirección:</strong> ${order.shipping.calle} ${order.shipping.numero}, ${order.shipping.ciudad}, ${order.shipping.provincia}`
              : `<strong>Sucursal de retiro:</strong> ${order.shipping.correo} (${order.shipping.sucursal})`
          }
        </p>
        
        <hr style="border: none; border-top: 1px solid #eee;" />
        
        <p style="text-align: center; color: #777; font-size: 12px;">
          Si tenés alguna duda con tu pedido, respondé directamente a este correo o escribinos por WhatsApp.
        </p>
      </div>
    `,
  };

  // Enviamos el mail real
  await transporter.sendMail(mailOptions);
};