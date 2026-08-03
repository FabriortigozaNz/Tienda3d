import { Router } from "express";
import { quoteShipping, importarEnvio, getSucursales } from "../controllers/shippingController";

const router = Router();

// POST /api/shipping/quote
router.post("/quote", quoteShipping);

// POST /api/shipping/import/:orderId
router.post("/import/:orderId", importarEnvio);

// GET /api/shipping/agencies
router.get("/agencies", getSucursales);

export default router;
