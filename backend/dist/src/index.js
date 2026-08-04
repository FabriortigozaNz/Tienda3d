"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_mongo_sanitize_1 = __importDefault(require("express-mongo-sanitize"));
const connectDb_1 = require("../config/connectDb");
const authRouter_1 = require("../routes/authRouter");
const productRouter_1 = require("../routes/productRouter");
const mercadopagoRouter_1 = require("../routes/mercadopagoRouter");
const orderRouter_1 = require("../routes/orderRouter");
const webhookRouter_1 = require("../routes/webhookRouter");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const shippingRoutes_1 = __importDefault(require("../routes/shippingRoutes"));
try {
    process.loadEnvFile();
}
catch (error) {
    console.log("ℹ️ No se encontró .env local, se usan las variables de entorno del sistema.");
}
const PORT = process.env.PORT || 3000;
const app = (0, express_1.default)();
// Seguridad
app.use((0, helmet_1.default)());
const limiter = (0, express_rate_limit_1.default)({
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
app.use((0, cors_1.default)({
    origin: true, // Permite cualquier puerto local (ej: :3001, :3002) de forma transparente
    credentials: true,
}));
// Parse JSON
app.use(express_1.default.json());
// Evitar inyecciones Mongo
app.use((0, express_mongo_sanitize_1.default)());
// Rutas
app.use("/api/auth", authRouter_1.authRouter);
app.use("/api/products", productRouter_1.productRouter);
app.use("/api/mp", mercadopagoRouter_1.mercadopagoRouter);
app.use("/api/mp", webhookRouter_1.webhookRouter);
app.use("/api/orders", orderRouter_1.orderRouter);
app.use("/api/shipping", shippingRoutes_1.default);
// Middleware global errores
app.use((err, req, res, next) => {
    console.error("🔥 ERROR:", err);
    res.status(500).json({
        success: false,
        message: "Error interno del servidor",
    });
});
app.listen(PORT, () => __awaiter(void 0, void 0, void 0, function* () {
    yield (0, connectDb_1.connectDb)();
    console.log(`✅ Servidor escuchando puerto ${PORT}`);
}));
