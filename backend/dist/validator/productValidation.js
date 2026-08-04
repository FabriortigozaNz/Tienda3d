"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productSchema = void 0;
const zod_1 = require("zod");
exports.productSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(3, "Nombre mínimo 3 caracteres")
        .trim(), // 🧼 "   Cubo Zelda   " -> "Cubo Zelda"
    price: zod_1.z.coerce
        .number()
        .positive("Precio debe ser mayor que 0"),
    category: zod_1.z.enum([
        "Decoracion",
        "Vasos",
        "Llaveros",
        "Repuestos",
        "Hogar"
    ]),
    stock: zod_1.z.coerce
        .number()
        .int()
        .min(0, "Stock no puede ser negativo"),
    description: zod_1.z
        .string()
        .min(10, "Descripción muy corta")
        .trim() // 🧼 Limpia saltos de línea o espacios innecesarios al inicio/final
        .optional()
        .default(""),
    weight: zod_1.z.coerce
        .number()
        .min(0, "Peso inválido"),
    width: zod_1.z.coerce
        .number()
        .min(0, "Ancho inválido"),
    height: zod_1.z.coerce
        .number()
        .min(0, "Alto inválido"),
    length: zod_1.z.coerce
        .number()
        .min(0, "Largo inválido"),
});
