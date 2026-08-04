"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const shippingController_1 = require("../controllers/shippingController");
const router = (0, express_1.Router)();
// POST /api/shipping/quote
router.post("/quote", shippingController_1.quoteShipping);
// POST /api/shipping/import/:orderId
router.post("/import/:orderId", shippingController_1.importarEnvio);
// GET /api/shipping/agencies
router.get("/agencies", shippingController_1.getSucursales);
exports.default = router;
