import { Router } from "express";
import { handleWebhook } from "../controllers/webhookController";

const router = Router();

// ✅ SOLO PARA PRUEBA
router.get("/webhook", (req, res) => {
  console.log("🟢 GET funcionando");
  res.send("ok");
});

// Ruta que recibirá las notificaciones de Mercado Pago
router.post("/webhook", handleWebhook);

export { router as webhookRouter };