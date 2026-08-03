import { Schema, model } from "mongoose";

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },

    price: {
      type: Number,
      default: 0,
    },

    description: {
      type: String,
      default: "",
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
    },

    image: {
      url: {
        type: String,
        required: true,
      },
      public_id: {
        type: String,
        required: true,
      },
    },

    category: {
      type: String,
      default: "Sin categoria",
      enum: ["Decoracion", "Vasos", "Llaveros", "Repuestos", "Hogar"],
    },

    // Datos para envíos (Andreani, Correo Argentino, OCA, etc.)
    shipping: {
      weight: {
        type: Number,
        default: 0, // 
      },

      width: {
        type: Number,
        default: 0, // cm
      },

      height: {
        type: Number,
        default: 0, // cm
      },

      length: {
        type: Number,
        default: 0, // cm
      },
    },
  },
  {
    versionKey: false,
  }
);

const Product = model("Product", productSchema);

export { Product };