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
exports.getOrders = exports.getOrderStatusByReference = exports.createOrder = void 0;
const Order_1 = require("../models/Order");
const ProductModel_1 = require("../models/ProductModel");
/**
 * Crea una nueva orden de compra y guarda datos de envío
 */
const createOrder = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    try {
        // 🧠 req.body ya viene 100% validado por el middleware de Zod
        const { email, items: frontendItems, shipping } = req.body;
        // 2. Aquí construiremos el array de ítems seguro y calcularemos el total
        const secureItems = [];
        let realTotalAmount = 0;
        for (const item of frontendItems) {
            // Buscamos el producto real en la DB
            const productInDB = yield ProductModel_1.Product.findById(item.product);
            if (!productInDB) {
                return res.status(404).json({
                    success: false,
                    message: `El producto con ID ${item.product} no existe en nuestra base de datos.`,
                });
            }
            // Calculamos el costo de este ítem usando el precio REAL de la DB
            realTotalAmount += productInDB.price * item.quantity;
            // Estructuramos el ítem asegurando que los datos críticos vengan de la DB, no del cliente
            secureItems.push({
                product: productInDB._id,
                name: productInDB.name, // Real de la DB
                price: productInDB.price, // Real de la DB
                quantity: item.quantity, // Cantidad solicitada por el usuario
                shipping: {
                    weight: (_b = (_a = productInDB.shipping) === null || _a === void 0 ? void 0 : _a.weight) !== null && _b !== void 0 ? _b : 0.5, // 500g por defecto si no tiene
                    width: (_d = (_c = productInDB.shipping) === null || _c === void 0 ? void 0 : _c.width) !== null && _d !== void 0 ? _d : 10,
                    height: (_f = (_e = productInDB.shipping) === null || _e === void 0 ? void 0 : _e.height) !== null && _f !== void 0 ? _f : 10,
                    length: (_h = (_g = productInDB.shipping) === null || _g === void 0 ? void 0 : _g.length) !== null && _h !== void 0 ? _h : 10,
                }
            });
        }
        // 🔧 El total recalculado server-side solo sumaba productos y se olvidaba
        // del costo de envío que el cliente ya vio y aceptó en el checkout.
        // Igual que con los precios, no confiamos en el totalAmount del cliente:
        // recalculamos el costo de envío también desde lo que vino en shipping.
        const shippingCost = Number(shipping === null || shipping === void 0 ? void 0 : shipping.shippingPrice) || 0;
        realTotalAmount += shippingCost;
        // 3. Generamos la referencia única para Mercado Pago
        const externalReference = `ORDER-${Date.now()}`;
        // 4. Creamos la orden combinando los datos del cliente y los procesados por el servidor
        const order = new Order_1.Order({
            user: (_j = req.user) === null || _j === void 0 ? void 0 : _j.id, // Si sumás authMiddleware a esta ruta, se guardará automáticamente el ID
            email,
            items: secureItems,
            totalAmount: realTotalAmount,
            externalReference,
            paymentStatus: "pending",
            shipping,
        });
        const savedOrder = yield order.save();
        console.log("✅ Orden guardada de forma segura. ID:", savedOrder._id);
        // 5. Respondemos al frontend con la orden segura
        res.status(201).json(Object.assign(Object.assign({}, savedOrder.toObject()), { orderId: savedOrder._id }));
    }
    catch (error) {
        next(error); // Va directo al manejador de errores global de app.ts
    }
});
exports.createOrder = createOrder;
/**
 * Devuelve SOLO el estado de pago de una orden (sin datos personales),
 * para que la pantalla de resultado de Mercado Pago pueda confirmar
 * el estado real en vez de confiar en los query params de la URL.
 */
const getOrderStatusByReference = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { externalReference } = req.params;
        const order = yield Order_1.Order.findOne({ externalReference }).select("externalReference paymentStatus totalAmount");
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Orden no encontrada",
            });
        }
        res.json({
            success: true,
            data: {
                externalReference: order.externalReference,
                paymentStatus: order.paymentStatus,
                totalAmount: order.totalAmount,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getOrderStatusByReference = getOrderStatusByReference;
/**
 * Obtiene el historial completo de ventas (Usado por AdminOrders.jsx)
 */
const getOrders = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const orders = yield Order_1.Order.find()
            .sort({ createdAt: -1 })
            .populate("items.product", "name price image");
        res.status(200).json({
            success: true,
            data: orders,
        });
    }
    catch (error) {
        next(error); // Va directo al manejador de errores global de app.ts
    }
});
exports.getOrders = getOrders;
