import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .min(3, "Nombre mínimo 3 caracteres")
    .trim(), // 🧼 "   Cubo Zelda   " -> "Cubo Zelda"

  price: z.coerce
    .number()
    .positive("Precio debe ser mayor que 0"),

  category: z.enum([
    "Decoracion",
    "Vasos",
    "Llaveros",
    "Repuestos",
    "Hogar"
  ]),

  stock: z.coerce
    .number()
    .int()
    .min(0, "Stock no puede ser negativo"),

  description: z
    .string()
    .min(10, "Descripción muy corta")
    .trim() // 🧼 Limpia saltos de línea o espacios innecesarios al inicio/final
    .optional()
    .default(""),

     weight: z.coerce
    .number()
    .min(0, "Peso inválido"),

  width: z.coerce
    .number()
    .min(0, "Ancho inválido"),

  height: z.coerce
    .number()
    .min(0, "Alto inválido"),

  length: z.coerce
    .number()
    .min(0, "Largo inválido"),
});