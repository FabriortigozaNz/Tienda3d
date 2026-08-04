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
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleWebhook = void 0;
const mercadopago_1 = require("mercadopago");
const Order_1 = require("../models/Order");
const ProductModel_1 = require("../models/ProductModel");
const emailService_1 = require("../utils/emailService");
const client = new mercadopago_1.MercadoPagoConfig({
    accessToken: process.env.MP_ACCESS_TOKEN,
});
const handleWebhook = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        console.log("🔔 Notificación recibida de Mercado Pago:", req.body);
        if (req.body.type === "payment" ||
            ((_a = req.body.action) === null || _a === void 0 ? void 0 : _a.includes("payment"))) {
            const paymentId = req.body.data.id;
            const payment = new mercadopago_1.Payment(client);
            const paymentInfo = yield payment.get({ id: paymentId });
            const status = paymentInfo.status;
            const externalReference = paymentInfo.external_reference;
            console.log("💳 Estado del pago:", status);
            console.log("🔗 External Reference:", externalReference);
            const order = yield Order_1.Order.findOne({ externalReference });
            if (!order) {
                console.warn(`No se encontró ninguna orden con la referencia: ${externalReference}`);
                return res.sendStatus(200);
            }
            const esAprobacionNueva = status === "approved" && order.paymentStatus !== "approved";
            if (esAprobacionNueva) {
                // 🔧 Mercado Pago puede reenviar la misma notificación más de una vez.
                // Este findOneAndUpdate es atómico: si dos notificaciones llegan casi
                // juntas, solo una va a encontrar la orden todavía "no aprobada" y
                // ganar la transición. La otra recibe null y no hace nada más.
                const ordenReclamada = yield Order_1.Order.findOneAndUpdate({ externalReference, paymentStatus: { $ne: "approved" } }, { paymentStatus: status, paymentId: String(paymentInfo.id) }, { new: true });
                if (ordenReclamada) {
                    console.log(`✅ Pago aprobado. Descontando stock para la orden: ${ordenReclamada._id}`);
                    for (const item of ordenReclamada.items) {
                        yield ProductModel_1.Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
                    }
                    try {
                        yield (0, emailService_1.enviarEmailConfirmacion)(ordenReclamada);
                        console.log(`📧 Email de confirmación enviado con éxito a ${ordenReclamada.email}`);
                    }
                    catch (mailError) {
                        // Un try/catch interno evita que un fallo en el mail rompa el flujo de la BD
                        console.error("❌ Error al enviar el email de confirmación:", mailError);
                    }
                }
                else {
                    console.log(`ℹ️ La orden con referencia ${externalReference} ya estaba aprobada (notificación duplicada de Mercado Pago, se ignora).`);
                }
            }
            else {
                // Cambios de estado que no son "recién aprobado" (pending, rejected,
                // cancelled, o un "approved" repetido): se actualizan sin tocar stock.
                order.paymentStatus = status;
                order.paymentId = String(paymentInfo.id);
                yield order.save();
                console.log(`Orden ${order._id} actualizada con estado: ${status}`);
            }
        }
        res.sendStatus(200);
    }
    catch (error) {
        console.error("Error en el webhook:", error);
        res.sendStatus(500);
    }
});
exports.handleWebhook = handleWebhook;
