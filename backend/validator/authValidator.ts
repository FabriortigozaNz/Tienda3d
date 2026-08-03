// src/validators/userValidator.ts
import { z } from "zod";

// 1. El Esquema (Lo usa el middleware de Express para validar)
export const userSchema = z.object({
  email: z
    .string()
    .email("Email inválido")
    .trim()
    .toLowerCase(),
    
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").max(12),
});

// 2. El Tipo de TypeScript (Reemplaza a tu vieja interface IUser automáticamente)
// Si en algún lado necesitas el tipo, importás 'UserType' y listo.
export type UserType = z.infer<typeof userSchema>;