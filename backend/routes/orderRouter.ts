import { Router } from "express";
import { createOrder, getOrders, getOrderStatusByReference } from "../controllers/orderController";
import { authMiddleware } from "../middleware/authMiddleware"
import { validateSchema } from "../middleware/validateSchema"; // 👈 Middleware genérico
import { orderSchema } from "../validator/orderValidation"; // 👈 Esquema de Zod
import { isAdmin } from "../middleware/IsAdmin"


const router = Router();

// 🧼 Aplicamos el filtro de Zod antes de mandar los datos al controlador
// (Si la compra requiere login, poné 'authMiddleware' justo antes de 'validateSchema')
router.post("/", validateSchema(orderSchema), createOrder);

// Ruta para obtener todas las órdenes (Panel de administración)
router.get("/", authMiddleware, isAdmin, getOrders);

router.get("/status/:externalReference", getOrderStatusByReference)

export { router as orderRouter };