"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderSchema = void 0;
const zod_1 = require("zod");
exports.orderSchema = zod_1.z.object({
    email: zod_1.z
        .string()
        .email("Email de orden inválido")
        .trim()
        .toLowerCase(), // 🧼 Sanitizado
    items: zod_1.z
        .array(zod_1.z.object({
        product: zod_1.z.string(),
        name: zod_1.z.string().min(2).trim(), // 🧼 Evita nombres con solo espacios
        quantity: zod_1.z.number().int().positive(),
        price: zod_1.z.number().positive(),
    }))
        .min(1),
    shipping: zod_1.z.object({
        nombre: zod_1.z.string().min(2).trim(), // 🧼 "  Fabricio " -> "Fabricio"
        apellido: zod_1.z.string().min(2).trim(), // 🧼
        telefono: zod_1.z.string().min(8).trim(), // 🧼
        dni: zod_1.z.string().min(7).trim(), // 🧼
        email: zod_1.z.string().email().trim().toLowerCase(), // 🧼 Doble seguridad
        tipoEnvio: zod_1.z.enum(["domicilio", "sucursal"]),
        // Campos opcionales pero que si vienen, se les quita los espacios:
        codigoPostal: zod_1.z.string().trim().optional(),
        provincia: zod_1.z.string().trim().optional(),
        ciudad: zod_1.z.string().trim().optional(),
        calle: zod_1.z.string().trim().optional(),
        numero: zod_1.z.string().trim().optional(),
        correo: zod_1.z.string().trim().optional(),
        sucursal: zod_1.z.string().trim().optional(),
        direccionSucursal: zod_1.z.string().trim().optional(),
        infoAdicional: zod_1.z.string().trim().optional(),
        shippingPrice: zod_1.z.coerce.number().min(0).optional(),
    }),
    totalAmount: zod_1.z.number().positive(),
    externalReference: zod_1.z.string().trim(),
});
