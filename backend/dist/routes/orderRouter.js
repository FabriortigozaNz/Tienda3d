"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderRouter = void 0;
const express_1 = require("express");
const orderController_1 = require("../controllers/orderController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const validateSchema_1 = require("../middleware/validateSchema"); // 👈 Middleware genérico
const orderValidation_1 = require("../validator/orderValidation"); // 👈 Esquema de Zod
const IsAdmin_1 = require("../middleware/IsAdmin");
const router = (0, express_1.Router)();
exports.orderRouter = router;
// 🧼 Aplicamos el filtro de Zod antes de mandar los datos al controlador
// (Si la compra requiere login, poné 'authMiddleware' justo antes de 'validateSchema')
router.post("/", (0, validateSchema_1.validateSchema)(orderValidation_1.orderSchema), orderController_1.createOrder);
// Ruta para obtener todas las órdenes (Panel de administración)
router.get("/", authMiddleware_1.authMiddleware, IsAdmin_1.isAdmin, orderController_1.getOrders);
router.get("/status/:externalReference", orderController_1.getOrderStatusByReference);
