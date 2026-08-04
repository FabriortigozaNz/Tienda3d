"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const authControllers_1 = require("../controllers/authControllers");
const createAdmin_1 = require("../controllers/createAdmin");
const authMiddleware_1 = require("../middleware/authMiddleware");
const IsAdmin_1 = require("../middleware/IsAdmin");
const validateSchema_1 = require("../middleware/validateSchema"); // 👈 Importamos el nuevo middleware
const authValidator_1 = require("../validator/authValidator"); // 👈 Importamos el esquema de Zod
const express_rate_limit_1 = __importDefault(require("express-rate-limit")); // 👈 1. Importamos la librería
const authRouter = (0, express_1.Router)();
exports.authRouter = authRouter;
// 👈 2. Definimos las reglas del limitador (5 intentos fallidos cada 15 minutos por IP)
const loginLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // Bloqueo por 15 minutos
    max: 5, // Límite de 5 peticiones
    message: {
        success: false,
        message: "Demasiados intentos de inicio de sesión. Por favor, intenta de nuevo en 15 minutos."
    },
    standardHeaders: true, // Envía la info de cuántos intentos quedan en los headers standard
    legacyHeaders: false, // Desactiva los headers antiguos (X-RateLimit-*)
});
// aquí llegan todas las peticiones que comienzan con "/api/auth"
authRouter.get("/", authMiddleware_1.authMiddleware, IsAdmin_1.isAdmin, authControllers_1.getUsers);
authRouter.post("/register", (0, validateSchema_1.validateSchema)(authValidator_1.userSchema), authControllers_1.register);
// 👈 3. Metemos el 'loginLimiter' justo en el medio, antes de tu controlador 'login'
authRouter.post("/login", loginLimiter, (0, validateSchema_1.validateSchema)(authValidator_1.userSchema), authControllers_1.login);
authRouter.post("/create-admin", createAdmin_1.createAdmin);
