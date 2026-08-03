import { Request, Response, NextFunction } from "express"
import { Product } from "../models/ProductModel"
import { deleteImage } from "../utils/cloudinary"
import cloudinary from '../config/Cloudinary'

// 1. OBTENER TODOS LOS PRODUCTOS
export const getAllProducts = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    const search = req.query.search?.toString()
    const category = req.query.category?.toString()

    let filter: Record<string, any> = {}

    if (search) {
      filter.name = { $regex: search, $options: "i" }
    }

    if (category) {
      filter.category = category
    }

    const products = await Product.find(filter)

    res.json({
      success: true,
      message: search || category ? "Productos filtrados" : "Todos los productos",
      data: products
    })
  } catch (error) {
    next(error)
  }
}

// 2. CREAR PRODUCTO
export const createProduct = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    if (!req.file || !req.file.path) {
      return res.status(400).json({ message: 'Imagen requerida' })
    }

    // Subir la imagen temporal guardada por multer a Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path)

    const newProduct = new Product({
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
    })

    await newProduct.save()

    res.status(201).json({
      success: true,
      message: "Successfully created product",
      data: newProduct
    })
  } catch (error) {
    next(error)
  }
}

// 3. EDITAR PRODUCTO
export const updateProduct = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    const { id } = req.params

    const existingProduct = await Product.findById(id)
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado"
      })
    }

    const updateData: Record<string, any> = {
      ...req.body,

      shipping: {
        weight: Number(req.body.weight),
        width: Number(req.body.width),
        height: Number(req.body.height),
        length: Number(req.body.length),
      }
    }

    // 🔧 Antes: si llegaba una imagen nueva desde EditProduct.jsx (req.file),
    // esta función nunca la procesaba, así que la imagen vieja quedaba para siempre.
    if (req.file && req.file.path) {
      const result = await cloudinary.uploader.upload(req.file.path)

      if (existingProduct.image?.public_id) {
        await deleteImage(existingProduct.image.public_id)
      }

      updateData.image = {
        url: result.secure_url,
        public_id: result.public_id,
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )

    res.json({
      success: true,
      message: "Producto actualizado correctamente",
      data: updatedProduct
    })
  } catch (error) {
    next(error)
  }
}

// 4. ELIMINAR PRODUCTO
export const deleteProduct = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    const id = req.params.id
    const product = await Product.findById(id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado"
      })
    }

    if (product.image?.public_id) {
      await deleteImage(product.image.public_id)
    }

    await Product.findByIdAndDelete(id)

    res.status(200).json({
      success: true,
      message: "Producto eliminado correctamente",
      data: { id }
    })
  } catch (error) {
    next(error)
  }
}

// 5. OBTENER PRODUCTO POR ID
export const getProductById = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    const { id } = req.params
    const producto = await Product.findById(id)
    if (!producto) return res.status(404).json({ message: "Producto no encontrado" })
    res.json({ data: producto })
  } catch (error) {
    next(error)
  }
}