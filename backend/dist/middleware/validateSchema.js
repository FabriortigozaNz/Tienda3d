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
exports.validateSchema = void 0;
const validateSchema = (schema) => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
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
        }
        catch (error) {
            // Si pasa algo rarísimo en el servidor, va al manejador de errores global
            next(error);
        }
    });
};
exports.validateSchema = validateSchema;
