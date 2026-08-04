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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAdmin = void 0;
const authModel_1 = require("../models/authModel");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const createAdmin = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const existingAdmin = yield authModel_1.Auth.findOne({ email: adminEmail });
        if (existingAdmin) {
            return res.status(409).json({ message: "El administrador ya fue creado previamente." });
        }
        const hash = yield bcryptjs_1.default.hash(adminPassword, 10);
        const admin = new authModel_1.Auth({
            email: adminEmail,
            password: hash,
            role: "admin",
        });
        yield admin.save();
        res.json({ message: "Admin creado con éxito de forma segura." });
    }
    catch (error) {
        res.status(500).json({ message: "Error", error: error.message });
    }
});
exports.createAdmin = createAdmin;
