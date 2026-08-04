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
exports.login = exports.register = exports.getUsers = void 0;
const authModel_1 = require("../models/authModel");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));

try {
  process.loadEnvFile();
} catch (error) {
  console.log("ℹ️ No se encontró .env local, se usan las variables de entorno del sistema.");
}



// OBTENER USUARIOS

const getUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const users = yield authModel_1.Auth.find({}, { password: 0 });
        res.json({
            success: true,
            data: users,
            message: "obteniendo todos los usuarios"
        });
    }
    catch (error) {
        const err = error;
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});
exports.getUsers = getUsers;
// REGISTRO (¡Pugado y Limpio!)
const register = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // 🧠 req.body ya viene validado, con .trim() y .toLowerCase() gracias al middleware
        const { email, password } = req.body;
        // VERIFICAR SI EL USUARIO YA EXISTE
        const existingUser = yield authModel_1.Auth.findOne({ email });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "El usuario ya existe con este email"
            });
        }
        // Hashear contraseña
        const hash = yield bcryptjs_1.default.hash(password, 10);
        const newUser = new authModel_1.Auth({
            email: email,
            password: hash,
            role: "user"
        });
        yield newUser.save();
        // Generar token inmediatamente después del registro
        const token = jsonwebtoken_1.default.sign({
            id: newUser._id,
            email: newUser.email,
            role: newUser.role
        }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.status(201).json({
            success: true,
            message: "usuario creado con éxito",
            token,
            user: {
                _id: newUser._id,
                email: newUser.email,
                role: newUser.role
            }
        });
    }
    catch (error) {
        const err = error;
        // Manejar error de email duplicado por base de datos (por seguridad extra)
        if (err.name === 'MongoServerError' && err.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "El email ya está registrado"
            });
        }
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});
exports.register = register;
// LOGIN
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        const foundUser = yield authModel_1.Auth.findOne({ email });
        if (!foundUser) {
            return res.status(401).json({
                success: false,
                message: "Credenciales inválidas (email no encontrado)"
            });
        }
        const match = yield bcryptjs_1.default.compare(password, foundUser.password);
        if (!match) {
            return res.status(401).json({
                success: false,
                message: "Credenciales inválidas (contraseña incorrecta)"
            });
        }
        const payload = {
            id: foundUser._id,
            email: foundUser.email,
            role: foundUser.role
        };
        const JWT_SECRET = process.env.JWT_SECRET;
        const token = jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: "1h" });
        res.status(200).json({
            success: true,
            message: "Inicio de sesión exitoso",
            token,
            user: {
                _id: foundUser._id,
                email: foundUser.email,
                role: foundUser.role
            }
        });
    }
    catch (error) {
        const err = error;
        res.status(500).json({
            success: false,
            message: err.message || "Error interno del servidor"
        });
    }
});
exports.login = login;
