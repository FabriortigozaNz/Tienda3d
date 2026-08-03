import { Router } from "express"
import { getUsers, register, login, } from "../controllers/authControllers"
import { createAdmin } from "../controllers/createAdmin"
import { authMiddleware } from "../middleware/authMiddleware"
import { isAdmin } from "../middleware/IsAdmin"
import { validateSchema } from "../middleware/validateSchema"; // 👈 Importamos el nuevo middleware
import { userSchema } from "../validator/authValidator"; // 👈 Importamos el esquema de Zod
import rateLimit from "express-rate-limit" // 👈 1. Importamos la librería

const authRouter = Router()

// 👈 2. Definimos las reglas del limitador (5 intentos fallidos cada 15 minutos por IP)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Bloqueo por 15 minutos
  max: 5, // Límite de 5 peticiones
  message: {
    success: false,
    message: "Demasiados intentos de inicio de sesión. Por favor, intenta de nuevo en 15 minutos."
  },
  standardHeaders: true, // Envía la info de cuántos intentos quedan en los headers standard
  legacyHeaders: false, // Desactiva los headers antiguos (X-RateLimit-*)
});

// aquí llegan todas las peticiones que comienzan con "/api/auth"
authRouter.get("/", authMiddleware, isAdmin, getUsers)
authRouter.post("/register", validateSchema(userSchema), register)

// 👈 3. Metemos el 'loginLimiter' justo en el medio, antes de tu controlador 'login'
authRouter.post("/login", loginLimiter, validateSchema(userSchema), login)

authRouter.post("/create-admin", createAdmin);

export { authRouter }