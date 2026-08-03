import { Request, Response, NextFunction } from "express";
import { Product } from "../models/ProductModel";
import axios from "axios";

// Códigos de provincia según ISO 3166-2:AR (los que usa Envia para Argentina)
const stateMap: Record<string, string> = {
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

export const quoteShipping = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    const { items, destinationZipCode, destinationState, destinationCity } = req.body;

    if (!items?.length || !destinationZipCode || !destinationState || !destinationCity) {
      return res.status(400).json({
        success: false,
        message: "Faltan campos obligatorios",
      });
    }

    let totalWeightKg = 0;
    const products = await Product.find({
      _id: { $in: items.map((item: { productId: string }) => item.productId) }
    });

    for (const item of items) {
      const product = products.find(p => p._id.toString() === item.productId);
      if (!product) continue;
      const rawWeight = product.shipping?.weight ?? 500;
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
    const resultadosPorCarrier = await Promise.allSettled(
      CARRIERS_TO_QUOTE.map((carrier) => {
        const body = {
          ...baseRequestBody,
          shipment: {
            type: 1, // 1 = Parcel, según la documentación oficial de Envia
            carrier
          }
        };

        console.log(`📤 REQUEST A ENVIA [${carrier}]:`, JSON.stringify(body, null, 2));

        return axios.post(ENVIA_RATE_URL, body, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });
      })
    );

    let todasLasTarifas: any[] = [];

    resultadosPorCarrier.forEach((resultado, index) => {
      const carrier = CARRIERS_TO_QUOTE[index];

      if (resultado.status === "fulfilled") {
        const tarifas = resultado.value.data?.data || [];
        console.log(`📦 RESPUESTA DE ENVIA [${carrier}]:`, JSON.stringify(tarifas, null, 2));
        todasLasTarifas = todasLasTarifas.concat(tarifas);
      } else {
        const errorData = resultado.reason?.response?.data || resultado.reason?.message;
        console.log(`🔥 ERROR DE ENVIA [${carrier}]:`, JSON.stringify(errorData));
      }
    });

    // ⚡ FILTRO DE COMPATIBILIDAD: nos quedamos solo con los carriers que nos interesan
    // (queda como red de seguridad aunque ya pedimos solo estos 3 explícitamente)
    const tarifasFiltradas = todasLasTarifas.filter((rate: any) => {
      const carrierLower = String(rate.carrier).toLowerCase();
      return (
        carrierLower === "andreani" ||
        carrierLower === "oca" ||
        carrierLower === "correoargentino"
      );
    });

    return res.json({
      success: true,
      data: tarifasFiltradas
    });

  } catch (error: any) {
    const errorString = error?.response?.data
      ? JSON.stringify(error.response.data)
      : error.message;

    console.log("🔥 ERROR DETECTADO CON ENVIA.COM:", errorString);

    return res.status(500).json({
      success: false,
      message: "Error de cotización",
      error: errorString
    });
  }
};

// ⚡ EXPORTACIONES REQUERIDAS POR TU ARCHIVO shippingRoutes.ts PARA EVITAR EL ERROR DE EXPRESS
export const importarEnvio = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  return res.status(501).json({
    success: false,
    message: "La generación de guías no está configurada. Solo se admite cotización."
  });
};

export const getSucursales = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  return res.status(501).json({
    success: false,
    message: "Las sucursales se obtienen dinámicamente mediante las tarifas de Envia.com."
  });
};