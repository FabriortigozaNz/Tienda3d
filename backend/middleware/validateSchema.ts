// src/middleware/validateSchema.ts
import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";

export const validateSchema = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
      // 🧼 Ejecutamos la validación y sanitización (.trim(), .toLowerCase(), etc.)
      const result = schema.safeParse(req.body);

      // ❌ Si los datos no cumplen con el esquema de Zod...
      if (!result.success) {
        // Mapeamos los errores para mandar un JSON super limpio al frontend
        const erroresFormateados = result.error.issues.map((err) => ({
          campo: err.path.join("."),
          mensaje: err.message,
        }));

        return res.status(400).json({
          success: false,
          message: "Error de validación en los datos enviados.",
          errors: erroresFormateados,
        });
      }

      // 🔥 EL TRUCO MÁGICO: Reemplazamos el req.body original
      // por el 'result.data' que ya viene limpio y sanitizado por Zod.
      req.body = result.data;

      // Todo piola, pasamos al siguiente middleware o al controlador
      next();
    } catch (error) {
      // Si pasa algo rarísimo en el servidor, va al manejador de errores global
      next(error);
    }
  };
};