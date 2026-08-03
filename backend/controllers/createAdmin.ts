import { Request, Response } from "express";
import { Auth } from "../models/authModel";
import bcrypt from "bcryptjs";

export const createAdmin = async (req: Request, res: Response): Promise<any> => {
  try {
    const { secretKey } = req.body;

    // 1. Doble capa de seguridad: Pide una clave secreta para poder ejecutar la función
    if (secretKey !== process.env.ADMIN_CREATION_SECRET) {
      return res.status(403).json({ message: "No autorizado." });
    }

    // 2. Leemos las credenciales desde el entorno, no del código
    const adminEmail = process.env.INITIAL_ADMIN_EMAIL;
    const adminPassword = process.env.INITIAL_ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      return res.status(500).json({ message: "Faltan las variables de entorno del Admin." });
    }

    // 3. Verificamos si ya existe para no duplicarlo
    const existingAdmin = await Auth.findOne({ email: adminEmail });
    if (existingAdmin) {
      return res.status(409).json({ message: "El administrador ya fue creado previamente." });
    }

    const hash = await bcrypt.hash(adminPassword, 10);

    const admin = new Auth({
      email: adminEmail,
      password: hash,
      role: "admin",
    });

    await admin.save();

    res.json({ message: "Admin creado con éxito de forma segura." });

  } catch (error: any) {
    res.status(500).json({ message: "Error", error: error.message });
  }
};