"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Order = void 0;
const mongoose_1 = require("mongoose");
const orderSchema = new mongoose_1.Schema({
    user: { type: mongoose_1.Schema.Types.ObjectId, ref: "Auth", required: false },
    email: { type: String, required: true },
    items: {
        type: [
            {
                product: { type: mongoose_1.Schema.Types.ObjectId, ref: "Product", required: true },
                name: { type: String, required: true },
                quantity: { type: Number, required: true },
                price: { type: Number, required: true },
                shipping: {
                    weight: { type: Number, default: 0 },
                    width: { type: Number, default: 0 },
                    height: { type: Number, default: 0 },
                    length: { type: Number, default: 0 },
                }
            },
        ],
        required: true,
        validate: {
            validator: (value) => value.length > 0,
            message: "La orden debe contener al menos un producto",
        },
    },
    shipping: {
        nombre: { type: String, required: true },
        apellido: { type: String, required: true },
        telefono: { type: String, required: true },
        dni: { type: String, required: true },
        email: { type: String, required: true },
        tipoEnvio: {
            type: String,
            enum: ["domicilio", "sucursal"],
            required: true,
        },
        codigoPostal: String,
        provincia: String,
        ciudad: String,
        calle: String,
        numero: String,
        correo: String,
        sucursal: String,
        direccionSucursal: String,
        infoAdicional: String,
        // 🔧 Faltaba: sin esto, Mongoose descartaba en silencio el costo de envío
        // al guardar la orden (aunque el totalAmount ya lo incluyera bien aparte).
        shippingPrice: { type: Number, default: 0 },
    },
    totalAmount: { type: Number, required: true },
    paymentStatus: {
        type: String,
        enum: ["pending", "approved", "rejected", "cancelled"],
        default: "pending",
    },
    paymentId: { type: String },
    externalReference: { type: String, required: true },
    shippingIntegration: {
        carrier: { type: String, default: "" }, // Guardará 'andreani', 'oca', etc.
        importedAt: { type: Date },
        status: { type: String, enum: ["imported", "failed", "pending"], default: "pending" },
        trackingNumber: { type: String, default: "" },
        errorMessage: { type: String, default: "" }
    }
}, { timestamps: true });
exports.Order = (0, mongoose_1.model)("Order", orderSchema);
