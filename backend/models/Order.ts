import { Schema, model, Document, Types } from "mongoose";

export interface IOrder extends Document {
  user?: Types.ObjectId; // opcional si el cliente está logueado
  email: string;
  items: {
    product: Types.ObjectId;
    name: string;
    quantity: number;
    price: number;
  }[];
  shipping:  {
  nombre: string;
  apellido: string;
  telefono: string;
  dni: string;
  email: string;
  tipoEnvio: "domicilio" | "sucursal";
  codigoPostal?: string;
  provincia?: string;
  ciudad?: string;
  calle?: string;
  numero?: string;
  correo?: string;
  sucursal?: string;
  direccionSucursal?: string;
  infoAdicional?: string;
  shippingPrice?: number;
};

  totalAmount: number;
  paymentStatus: "pending" | "approved" | "rejected" | "cancelled";
  paymentId?: string;
  externalReference: string; // referencia para Mercado Pago
  

    // 🔄 Cambiado a genérico para Envia.com
  shippingIntegration?: {
    carrier?: string; 
    importedAt?: Date;
    status?: "imported" | "failed" | "pending";
    trackingNumber?: string;
    errorMessage?: string;
  };
}


const orderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: "Auth", required: false },
    email: { type: String, required: true },
    items: {
      type: [
        {
          product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
          name: { type: String, required: true },
          quantity: { type: Number, required: true },
          price: { type: Number, required: true },
          shipping: {
          weight: { type: Number, default: 0 },
          width: { type: Number, default: 0 },
          height: { type: Number, default: 0 },
          length: { type: Number, default: 0 },
      }
        },
      ],
      required: true,
      validate: {
        validator: (value: any[]) => value.length > 0,
        message: "La orden debe contener al menos un producto",
      },
    },


    shipping: {
  nombre: { type: String, required: true },
  apellido: { type: String, required: true },
  telefono: { type: String, required: true },
  dni: { type: String, required: true },
  email: { type: String, required: true },

  tipoEnvio: {
    type: String,
    enum: ["domicilio", "sucursal"],
    required: true,
  },

  codigoPostal: String,
  provincia: String,
  ciudad: String,
  calle: String,
  numero: String,

  correo: String,
  sucursal: String,
  direccionSucursal: String,

  infoAdicional: String,

  // 🔧 Faltaba: sin esto, Mongoose descartaba en silencio el costo de envío
  // al guardar la orden (aunque el totalAmount ya lo incluyera bien aparte).
  shippingPrice: { type: Number, default: 0 },
},



    totalAmount: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    paymentId: { type: String },
    externalReference: { type: String, required: true },
    
    shippingIntegration: {
    carrier: { type: String, default: "" }, // Guardará 'andreani', 'oca', etc.
    importedAt: { type: Date },
    status: { type: String, enum: ["imported", "failed", "pending"], default: "pending" },
    trackingNumber: { type: String, default: "" },
    errorMessage: { type: String, default: "" }
    }
  },
  { timestamps: true }
);

export const Order = model<IOrder>("Order", orderSchema);