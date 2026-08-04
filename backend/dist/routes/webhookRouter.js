"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.webhookRouter = void 0;
const express_1 = require("express");
const webhookController_1 = require("../controllers/webhookController");
const router = (0, express_1.Router)();
exports.webhookRouter = router;
// ✅ SOLO PARA PRUEBA
router.get("/webhook", (req, res) => {
    console.log("🟢 GET funcionando");
    res.send("ok");
});
// Ruta que recibirá las notificaciones de Mercado Pago
router.post("/webhook", webhookController_1.handleWebhook);
