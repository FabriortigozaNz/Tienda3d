"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.productRouter = void 0;
const express_1 = require("express");
const productControllers_1 = require("../controllers/productControllers");
const authMiddleware_1 = require("../middleware/authMiddleware");
const IsAdmin_1 = require("../middleware/IsAdmin");
const validateSchema_1 = require("../middleware/validateSchema"); // 👈 Nuestro middleware genérico
const productValidation_1 = require("../validator/productValidation"); // 👈 El esquema de Zod
const Multer_1 = __importDefault(require("../config/Multer"));
const productRouter = (0, express_1.Router)();
exports.productRouter = productRouter;
//ruta publica
productRouter.get("/", productControllers_1.getAllProducts); // todos o filtrados por categoría
productRouter.get("/:id", productControllers_1.getProductById); // endpoint para un producto por id
//rutas protegidas solo para adminn
productRouter.post("/", authMiddleware_1.authMiddleware, IsAdmin_1.isAdmin, Multer_1.default.single("imagen"), (0, validateSchema_1.validateSchema)(productValidation_1.productSchema), productControllers_1.createProduct);
productRouter.delete("/:id", authMiddleware_1.authMiddleware, IsAdmin_1.isAdmin, productControllers_1.deleteProduct);
// 🔄 Para EDITAR: mandamos productSchema.partial() (vuelve todos los campos opcionales)
productRouter.patch("/:id", authMiddleware_1.authMiddleware, IsAdmin_1.isAdmin, Multer_1.default.single("imagen"), (0, validateSchema_1.validateSchema)(productValidation_1.productSchema.partial()), productControllers_1.updateProduct);
