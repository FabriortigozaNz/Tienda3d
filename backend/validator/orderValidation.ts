import { z } from "zod";

export const orderSchema = z.object({
  email: z
    .string()
    .email("Email de orden inválido")
    .trim()
    .toLowerCase(), // 🧼 Sanitizado

  items: z
    .array(
      z.object({
        product: z.string(),
        name: z.string().min(2).trim(), // 🧼 Evita nombres con solo espacios
        quantity: z.number().int().positive(),
        price: z.number().positive(),
      })
    )
    .min(1),

  shipping: z.object({
    nombre: z.string().min(2).trim(),     // 🧼 "  Fabricio " -> "Fabricio"
    apellido: z.string().min(2).trim(),   // 🧼
    telefono: z.string().min(8).trim(),   // 🧼
    dni: z.string().min(7).trim(),        // 🧼
    email: z.string().email().trim().toLowerCase(), // 🧼 Doble seguridad

    tipoEnvio: z.enum(["domicilio", "sucursal"]),

    // Campos opcionales pero que si vienen, se les quita los espacios:
    codigoPostal: z.string().trim().optional(),
    provincia: z.string().trim().optional(),
    ciudad: z.string().trim().optional(),
    calle: z.string().trim().optional(),
    numero: z.string().trim().optional(),
    correo: z.string().trim().optional(),
    sucursal: z.string().trim().optional(),
    direccionSucursal: z.string().trim().optional(),
    infoAdicional: z.string().trim().optional(),
    shippingPrice: z.coerce.number().min(0).optional(),
  }),

  totalAmount: z.number().positive(),
  externalReference: z.string().trim(),
});