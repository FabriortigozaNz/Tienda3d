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
exports.connectDb = void 0;
const mongoose_1 = require("mongoose");


try {
  process.loadEnvFile();
} catch (error) {
  console.log("ℹ️ No se encontró .env local, se usan las variables de entorno del sistema.");
}


const URI_DB = process.env.URI_DB || "mongodb://localhost:27017/Productos";
const connectDb = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield (0, mongoose_1.connect)(URI_DB);
        console.log(`✅ Servidor de Mongo DB en escucha`);
    }
    catch (error) {
        console.log(`🛑 Error al conectarse al servidor de Mongo DB | ${error.message}`);
    }
});
exports.connectDb = connectDb;
