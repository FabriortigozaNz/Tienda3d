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
exports.getSucursales = exports.importarEnvio = exports.quoteShipping = void 0;
const ProductModel_1 = require("../models/ProductModel");
const axios_1 = __importDefault(require("axios"));
// Códigos de provincia según ISO 3166-2:AR (los que usa Envia para Argentina)
const stateMap = {
    "FORMOSA": "P",
    "CORDOBA": "X",
    "BUENOS AIRES": "B",
    "SANTA FE": "S",
    "CHACO": "H",
    "CORRIENTES": "W",
    "MISIONES": "N",
    "ENTRE RIOS": "E",
    "MENDOZA": "M",
    "SALTA": "A",
    "JUJUY": "Y",
    "TUCUMAN": "T",
    "SAN JUAN": "J",
    "SAN LUIS": "D",
    "LA PAMPA": "L",
    "LA RIOJA": "F",
    "CATAMARCA": "K",
    "CHUBUT": "U",
    "CIUDAD AUTONOMA DE BUENOS AIRES": "C",
    "NEUQUEN": "Q",
    "RIO NEGRO": "R",
    "SANTA CRUZ": "Z",
    "SANTIAGO DEL ESTERO": "G",
    "TIERRA DEL FUEGO": "V",
};
// Carriers a cotizar. Envia solo acepta UN carrier por request,
// así que hay que llamar el endpoint una vez por cada uno.
const CARRIERS_TO_QUOTE = ["andreani", "oca", "correoArgentino"];
const quoteShipping = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    try {
        const { items, destinationZipCode, destinationState, destinationCity } = req.body;
        if (!(items === null || items === void 0 ? void 0 : items.length) || !destinationZipCode || !destinationState || !destinationCity) {
            return res.status(400).json({
                success: false,
                message: "Faltan campos obligatorios",
            });
        }
        let totalWeightKg = 0;
        const products = yield ProductModel_1.Product.find({
            _id: { $in: items.map((item) => item.productId) }
        });
        for (const item of items) {
            const product = products.find(p => p._id.toString() === item.productId);
            if (!product)
                continue;
            const rawWeight = (_b = (_a = product.shipping) === null || _a === void 0 ? void 0 : _a.weight) !== null && _b !== void 0 ? _b : 500;
            const weightInKg = rawWeight < 5 ? rawWeight : rawWeight / 1000;
            totalWeightKg += weightInKg * item.quantity;
        }
        const finalWeightKg = totalWeightKg > 0 ? totalWeightKg : 0.5;
        // Normalización estricta para la API de Envia en Argentina (Mayúsculas y sin tildes)
        const normalizedState = String(destinationState)
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toUpperCase();
        const stateCode = stateMap[normalizedState];
        if (!stateCode) {
            return res.status(400).json({
                success: false,
                message: `Provincia no reconocida: "${destinationState}". Revisá el stateMap del backend.`,
            });
        }
        const cleanCity = String(destinationCity)
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toUpperCase();
        const postalCodeOrigin = process.env.CORREO_POSTAL_CODE_ORIGIN || "3600";
        // Verificación y limpieza manual del formato del Token de Acceso
        let token = process.env.ENVIA_ACCESS_TOKEN || "";
        if (token.startsWith("Bearer ")) {
            token = token.replace("Bearer ", "");
        }
        token = token.trim();
        const baseRequestBody = {
            origin: {
                country: "AR",
                postalCode: String(postalCodeOrigin),
                state: "P", // Formosa
                city: "FORMOSA"
            },
            destination: {
                country: "AR",
                postalCode: String(destinationZipCode),
                state: stateCode,
                city: cleanCity
            },
            packages: [
                {
                    content: "Productos e-commerce",
                    amount: 1,
                    type: "box",
                    weight: finalWeightKg,
                    weightUnit: "KG",
                    lengthUnit: "CM",
                    dimensions: {
                        length: 30,
                        width: 20,
                        height: 20
                    }
                }
            ]
        };
        // Entorno Sandbox (credenciales de prueba). Para pasar a producción,
        // cambiar por: https://api.envia.com/ship/rate/
        const ENVIA_RATE_URL = "https://api-test.envia.com/ship/rate/";
        // Una request por carrier, en paralelo. allSettled: si un carrier
        // falla o no tiene cobertura, no tira abajo a los otros dos.
        const resultadosPorCarrier = yield Promise.allSettled(CARRIERS_TO_QUOTE.map((carrier) => {
            const body = Object.assign(Object.assign({}, baseRequestBody), { shipment: {
                    type: 1, // 1 = Parcel, según la documentación oficial de Envia
                    carrier
                } });
            console.log(`📤 REQUEST A ENVIA [${carrier}]:`, JSON.stringify(body, null, 2));
            return axios_1.default.post(ENVIA_RATE_URL, body, {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });
        }));
        let todasLasTarifas = [];
        resultadosPorCarrier.forEach((resultado, index) => {
            var _a, _b, _c, _d;
            const carrier = CARRIERS_TO_QUOTE[index];
            if (resultado.status === "fulfilled") {
                const tarifas = ((_a = resultado.value.data) === null || _a === void 0 ? void 0 : _a.data) || [];
                console.log(`📦 RESPUESTA DE ENVIA [${carrier}]:`, JSON.stringify(tarifas, null, 2));
                todasLasTarifas = todasLasTarifas.concat(tarifas);
            }
            else {
                const errorData = ((_c = (_b = resultado.reason) === null || _b === void 0 ? void 0 : _b.response) === null || _c === void 0 ? void 0 : _c.data) || ((_d = resultado.reason) === null || _d === void 0 ? void 0 : _d.message);
                console.log(`🔥 ERROR DE ENVIA [${carrier}]:`, JSON.stringify(errorData));
            }
        });
        // ⚡ FILTRO DE COMPATIBILIDAD: nos quedamos solo con los carriers que nos interesan
        // (queda como red de seguridad aunque ya pedimos solo estos 3 explícitamente)
        const tarifasFiltradas = todasLasTarifas.filter((rate) => {
            const carrierLower = String(rate.carrier).toLowerCase();
            return (carrierLower === "andreani" ||
                carrierLower === "oca" ||
                carrierLower === "correoargentino");
        });
        return res.json({
            success: true,
            data: tarifasFiltradas
        });
    }
    catch (error) {
        const errorString = ((_c = error === null || error === void 0 ? void 0 : error.response) === null || _c === void 0 ? void 0 : _c.data)
            ? JSON.stringify(error.response.data)
            : error.message;
        console.log("🔥 ERROR DETECTADO CON ENVIA.COM:", errorString);
        return res.status(500).json({
            success: false,
            message: "Error de cotización",
            error: errorString
        });
    }
});
exports.quoteShipping = quoteShipping;
// ⚡ EXPORTACIONES REQUERIDAS POR TU ARCHIVO shippingRoutes.ts PARA EVITAR EL ERROR DE EXPRESS
const importarEnvio = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    return res.status(501).json({
        success: false,
        message: "La generación de guías no está configurada. Solo se admite cotización."
    });
});
exports.importarEnvio = importarEnvio;
const getSucursales = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    return res.status(501).json({
        success: false,
        message: "Las sucursales se obtienen dinámicamente mediante las tarifas de Envia.com."
    });
});
exports.getSucursales = getSucursales;
