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
exports.mercadopagoRouter = void 0;
const express_1 = require("express");
const mercadopago_1 = require("mercadopago");
const Order_1 = require("../models/Order");
const router = (0, express_1.Router)();
exports.mercadopagoRouter = router;
const client = new mercadopago_1.MercadoPagoConfig({
    accessToken: process.env.MP_ACCESS_TOKEN,
});
router.post("/create-preference", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { orderId } = req.body;
        console.log("📦 orderId recibido:", orderId);
        const order = yield Order_1.Order.findById(orderId);
        if (!order) {
            console.log("❌ Orden no encontrada en la base de datos");
            return res.status(404).json({ message: "Orden no encontrada" });
        }
        console.log("✅ Orden encontrada:", order);
        // ✅ Mapear los productos al formato requerido por Mercado Pago
        const items = order.items.map((item) => ({
            id: item.product.toString(),
            title: item.name,
            quantity: Number(item.quantity),
            unit_price: Number(item.price),
            currency_id: "ARS",
        }));
        // 🔧 Antes el envío nunca se sumaba acá: Mercado Pago cobraba solo el
        // subtotal de productos, aunque order.totalAmount ya incluyera el envío.
        const shippingPrice = Number((_a = order.shipping) === null || _a === void 0 ? void 0 : _a.shippingPrice) || 0;
        if (shippingPrice > 0) {
            items.push({
                id: "shipping",
                title: "Costo de envío",
                quantity: 1,
                unit_price: shippingPrice,
                currency_id: "ARS",
            });
        }
        // 🔧 Red de seguridad: si en el futuro se rompe esta suma de nuevo
        // (ej. alguien agrega un descuento y se olvida de este archivo),
        // esto lo va a dejar bien visible en los logs en vez de fallar en silencio.
        const itemsTotal = items.reduce((acc, i) => acc + i.unit_price * i.quantity, 0);
        if (Math.abs(itemsTotal - order.totalAmount) > 0.01) {
            console.warn(`⚠️ El total de items enviados a Mercado Pago ($${itemsTotal}) no coincide con order.totalAmount ($${order.totalAmount}) para la orden ${order._id}`);
        }
        const preference = new mercadopago_1.Preference(client);
        const result = yield preference.create({
            body: {
                items,
                external_reference: order.externalReference,
                notification_url: process.env.MP_NOTIFICATION_URL || "https://prologue-thesaurus-ethics.ngrok-free.dev/api/mp/webhook",
                back_urls: {
                    success: "http://localhost:3001/payment-success",
                    failure: "http://localhost:3001/payment-failure",
                    pending: "http://localhost:3001/payment-pending",
                },
                auto_return: "approved",
            },
        });
        console.log("✅ Preferencia creada:", result.id);
        res.json({
            id: result.id,
            init_point: result.init_point,
        });
    }
    catch (error) {
        console.error("🔥 Error detallado al crear la preferencia:", error);
        console.error("📌 Mensaje:", error.message);
        res.status(500).json({
            message: "Error al crear la preferencia",
            error: error.message,
        });
    }
}));
