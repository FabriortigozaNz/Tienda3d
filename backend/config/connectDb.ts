import { connect } from "mongoose";

try {
  process.loadEnvFile();
} catch (error) {
  console.log("ℹ️ No se encontró .env local, se usan las variables de entorno del sistema.");
}

const URI_DB = process.env.URI_DB || "mongodb://localhost:27017/Productos";

const connectDb = async () => {
  try {
    await connect(URI_DB)
    console.log(`✅ Servidor de Mongo DB en escucha`)
  } catch (error) {
    console.log(`🛑 Error al conectarse al servidor de Mongo DB | ${(error as Error).message}`)
  }
}

export { connectDb }