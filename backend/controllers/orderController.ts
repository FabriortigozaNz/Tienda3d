// src/controllers/orderController.ts
import { Request, Response, NextFunction } from "express";
import { Order } from "../models/Order";
import { Product } from "../models/ProductModel";

/**
 * Crea una nueva orden de compra y guarda datos de envío
 */
export const createOrder = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {  
    // 🧠 req.body ya viene 100% validado por el middleware de Zod
    const { email, items: frontendItems, shipping } = req.body;

    // 2. Aquí construiremos el array de ítems seguro y calcularemos el total
    const secureItems = [];
    let realTotalAmount = 0;

    for (const item of frontendItems) {
      // Buscamos el producto real en la DB
      const productInDB = await Product.findById(item.product);
      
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
        name: productInDB.name,     // Real de la DB
        price: productInDB.price,   // Real de la DB
        quantity: item.quantity,    // Cantidad solicitada por el usuario
        shipping: {
        weight: productInDB.shipping?.weight ?? 0.5, // 500g por defecto si no tiene
        width: productInDB.shipping?.width ?? 10,
        height: productInDB.shipping?.height ?? 10,
        length: productInDB.shipping?.length ?? 10,
    }
      });
    }

    // 🔧 El total recalculado server-side solo sumaba productos y se olvidaba
    // del costo de envío que el cliente ya vio y aceptó en el checkout.
    // Igual que con los precios, no confiamos en el totalAmount del cliente:
    // recalculamos el costo de envío también desde lo que vino en shipping.
    const shippingCost = Number(shipping?.shippingPrice) || 0;
    realTotalAmount += shippingCost;

    // 3. Generamos la referencia única para Mercado Pago
    const externalReference = `ORDER-${Date.now()}`;

    // 4. Creamos la orden combinando los datos del cliente y los procesados por el servidor
    const order = new Order({
      user: req.user?.id, // Si sumás authMiddleware a esta ruta, se guardará automáticamente el ID
      email,
      items: secureItems, 
      totalAmount: realTotalAmount, 
      externalReference,
      paymentStatus: "pending",
      shipping,
    });

    const savedOrder = await order.save();
    console.log("✅ Orden guardada de forma segura. ID:", savedOrder._id);

    // 5. Respondemos al frontend con la orden segura
    res.status(201).json({
      ...savedOrder.toObject(),
      orderId: savedOrder._id 
    });

  } catch (error) {
    next(error); // Va directo al manejador de errores global de app.ts
  }
};

/**
 * Devuelve SOLO el estado de pago de una orden (sin datos personales),
 * para que la pantalla de resultado de Mercado Pago pueda confirmar
 * el estado real en vez de confiar en los query params de la URL.
 */
export const getOrderStatusByReference = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    const { externalReference } = req.params;

    const order = await Order.findOne({ externalReference }).select(
      "externalReference paymentStatus totalAmount"
    );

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
  } catch (error) {
    next(error);
  }
};

/**
 * Obtiene el historial completo de ventas (Usado por AdminOrders.jsx)
 */
export const getOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("items.product", "name price image");

    res.status(200).json({
      success: true,
      data: orders,
    });

  } catch (error) {
    next(error); // Va directo al manejador de errores global de app.ts
  }
};