import { Request, Response } from "express"
import { Auth } from "../models/authModel"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

try {
  process.loadEnvFile();
} catch (error) {
  console.log("ℹ️ No se encontró .env local, se usan las variables de entorno del sistema.");
}

// OBTENER USUARIOS
const getUsers = async (req: Request, res: Response): Promise<any> => {
  try {
    const users = await Auth.find({}, { password: 0 })
    res.json({
      success: true,
      data: users,
      message: "obteniendo todos los usuarios"
    })
  } catch (error) {
    const err = error as Error
    res.status(500).json({
      success: false,
      message: err.message
    })
  }
}

// REGISTRO (¡Pugado y Limpio!)
const register = async (req: Request, res: Response): Promise<any> => {
  try {
    // 🧠 req.body ya viene validado, con .trim() y .toLowerCase() gracias al middleware
    const { email, password } = req.body

    // VERIFICAR SI EL USUARIO YA EXISTE
    const existingUser = await Auth.findOne({ email })
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "El usuario ya existe con este email"
      })
    }

    // Hashear contraseña
    const hash = await bcrypt.hash(password, 10)

    const newUser = new Auth({
      email: email,
      password: hash,
      role: "user"
    })

    await newUser.save()

    // Generar token inmediatamente después del registro
    const token = jwt.sign(
      {
        id: newUser._id,
        email: newUser.email,
        role: newUser.role
      },
      process.env.JWT_SECRET!,
      { expiresIn: '1h' }
    )

    res.status(201).json({
      success: true,
      message: "usuario creado con éxito",
      token,
      user: {
        _id: newUser._id,
        email: newUser.email,
        role: newUser.role
      }
    })
  } catch (error) {
    const err = error as Error

    // Manejar error de email duplicado por base de datos (por seguridad extra)
    if (err.name === 'MongoServerError' && (err as any).code === 11000) {
      return res.status(409).json({
        success: false,
        message: "El email ya está registrado"
      })
    }
    
    res.status(500).json({
      success: false,
      message: err.message
    })
  }
}

// LOGIN
const login = async (req: Request, res: Response): Promise<any> => {
  try {
    const { email, password } = req.body

    const foundUser = await Auth.findOne({ email })
    if (!foundUser) {
      return res.status(401).json({
        success: false,
        message: "Credenciales inválidas (email no encontrado)"
      })
    }

    const match = await bcrypt.compare(password, foundUser.password)
    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Credenciales inválidas (contraseña incorrecta)"
      })
    }

    const payload = {
      id: foundUser._id,
      email: foundUser.email,
      role: foundUser.role
    }

    const JWT_SECRET = process.env.JWT_SECRET!
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" })

    res.status(200).json({
      success: true,
      message: "Inicio de sesión exitoso",
      token,
      user: {
        _id: foundUser._id,
        email: foundUser.email,
        role: foundUser.role
      }
    })
  } catch (error) {
    const err = error as Error
    res.status(500).json({
      success: false,
      message: err.message || "Error interno del servidor"
    })
  }
}

export { getUsers, register, login }