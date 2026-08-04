import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import { connectDb } from "../config/connectDb";
import { authRouter } from "../routes/authRouter";
import { productRouter } from "../routes/productRouter";
import { mercadopagoRouter } from "../routes/mercadopagoRouter";
import { orderRouter } from "../routes/orderRouter";
import { webhookRouter } from "../routes/webhookRouter";
import rateLimit from "express-rate-limit";
import shippingRoutes from "../routes/shippingRoutes";

try {
  process.loadEnvFile();
} catch (error) {
  console.log("ℹ️ No se encontró .env local, se usan las variables de entorno del sistema.");
}

const PORT = process.env.PORT || 3000;

const app = express();

// Seguridad
app.use(helmet());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests
  message: {
    success: false,
    message: "Demasiadas solicitudes. Intenta nuevamente más tarde.",
  },
});

// 🛠️ DESACTIVADO TEMPORALMENTE PARA PRUEBAS (Comentado para que no te bloquee por clics seguidos)
// app.use(limiter);

// 🛠️ CONFIGURACIÓN DE CORS FLEXIBLE PARA DESARROLLO LOCAL
app.use(
  cors({
    origin: true, // Permite cualquier puerto local (ej: :3001, :3002) de forma transparente
    credentials: true,
  })
);

// Parse JSON
app.use(express.json());

// Evitar inyecciones Mongo
app.use(mongoSanitize() as express.RequestHandler);

// Rutas
app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);

app.use("/api/mp", mercadopagoRouter);
app.use("/api/mp", webhookRouter);

app.use("/api/orders", orderRouter);

app.use("/api/shipping", shippingRoutes);

// Middleware global errores
app.use(
  (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    console.error("🔥 ERROR:", err);

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
    });
  }
);

app.listen(PORT, async () => {
  await connectDb();

  console.log(
    `✅ Servidor escuchando puerto ${PORT}`
  );
});