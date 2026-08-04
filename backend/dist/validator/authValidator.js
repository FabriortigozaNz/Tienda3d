"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userSchema = void 0;
// src/validators/userValidator.ts
const zod_1 = require("zod");
// 1. El Esquema (Lo usa el middleware de Express para validar)
exports.userSchema = zod_1.z.object({
    email: zod_1.z
        .string()
        .email("Email inválido")
        .trim()
        .toLowerCase(),
    password: zod_1.z.string().min(6, "La contraseña debe tener al menos 6 caracteres").max(12),
});
