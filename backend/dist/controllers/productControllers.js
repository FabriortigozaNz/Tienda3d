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
exports.getProductById = exports.deleteProduct = exports.updateProduct = exports.createProduct = exports.getAllProducts = void 0;
const ProductModel_1 = require("../models/ProductModel");
const cloudinary_1 = require("../utils/cloudinary");
const Cloudinary_1 = __importDefault(require("../config/Cloudinary"));
// 1. OBTENER TODOS LOS PRODUCTOS
const getAllProducts = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const search = (_a = req.query.search) === null || _a === void 0 ? void 0 : _a.toString();
        const category = (_b = req.query.category) === null || _b === void 0 ? void 0 : _b.toString();
        let filter = {};
        if (search) {
            filter.name = { $regex: search, $options: "i" };
        }
        if (category) {
            filter.category = category;
        }
        const products = yield ProductModel_1.Product.find(filter);
        res.json({
            success: true,
            message: search || category ? "Productos filtrados" : "Todos los productos",
            data: products
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllProducts = getAllProducts;
// 2. CREAR PRODUCTO
const createProduct = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.file || !req.file.path) {
            return res.status(400).json({ message: 'Imagen requerida' });
        }
        // Subir la imagen temporal guardada por multer a Cloudinary
        const result = yield Cloudinary_1.default.uploader.upload(req.file.path);
        const newProduct = new ProductModel_1.Product({
            name: req.body.name,
            price: Number(req.body.price),
            category: req.body.category,
            stock: Number(req.body.stock),
            description: req.body.description,
            shipping: {
                weight: Number(req.body.weight),
                width: Number(req.body.width),
                height: Number(req.body.height),
                length: Number(req.body.length),
            },
            image: {
                url: result.secure_url,
                public_id: result.public_id,
            }
        });
        yield newProduct.save();
        res.status(201).json({
            success: true,
            message: "Successfully created product",
            data: newProduct
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createProduct = createProduct;
// 3. EDITAR PRODUCTO
const updateProduct = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id } = req.params;
        const existingProduct = yield ProductModel_1.Product.findById(id);
        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Producto no encontrado"
            });
        }
        const updateData = Object.assign(Object.assign({}, req.body), { shipping: {
                weight: Number(req.body.weight),
                width: Number(req.body.width),
                height: Number(req.body.height),
                length: Number(req.body.length),
            } });
        // 🔧 Antes: si llegaba una imagen nueva desde EditProduct.jsx (req.file),
        // esta función nunca la procesaba, así que la imagen vieja quedaba para siempre.
        if (req.file && req.file.path) {
            const result = yield Cloudinary_1.default.uploader.upload(req.file.path);
            if ((_a = existingProduct.image) === null || _a === void 0 ? void 0 : _a.public_id) {
                yield (0, cloudinary_1.deleteImage)(existingProduct.image.public_id);
            }
            updateData.image = {
                url: result.secure_url,
                public_id: result.public_id,
            };
        }
        const updatedProduct = yield ProductModel_1.Product.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
        res.json({
            success: true,
            message: "Producto actualizado correctamente",
            data: updatedProduct
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateProduct = updateProduct;
// 4. ELIMINAR PRODUCTO
const deleteProduct = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const id = req.params.id;
        const product = yield ProductModel_1.Product.findById(id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Producto no encontrado"
            });
        }
        if ((_a = product.image) === null || _a === void 0 ? void 0 : _a.public_id) {
            yield (0, cloudinary_1.deleteImage)(product.image.public_id);
        }
        yield ProductModel_1.Product.findByIdAndDelete(id);
        res.status(200).json({
            success: true,
            message: "Producto eliminado correctamente",
            data: { id }
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteProduct = deleteProduct;
// 5. OBTENER PRODUCTO POR ID
const getProductById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const producto = yield ProductModel_1.Product.findById(id);
        if (!producto)
            return res.status(404).json({ message: "Producto no encontrado" });
        res.json({ data: producto });
    }
    catch (error) {
        next(error);
    }
});
exports.getProductById = getProductById;
