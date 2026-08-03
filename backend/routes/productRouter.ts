import { Router } from "express"
import { createProduct,  getAllProducts, updateProduct, deleteProduct,getProductById } from "../controllers/productControllers"
import { authMiddleware} from "../middleware/authMiddleware"
import { isAdmin } from "../middleware/IsAdmin"
import { validateSchema } from "../middleware/validateSchema"; // 👈 Nuestro middleware genérico
import { productSchema } from "../validator/productValidation"; // 👈 El esquema de Zod
import upload from '../config/Multer';

const productRouter = Router()

//ruta publica
productRouter.get("/", getAllProducts) // todos o filtrados por categoría

productRouter.get("/:id", getProductById); // endpoint para un producto por id



//rutas protegidas solo para adminn
productRouter.post("/", authMiddleware,isAdmin, upload.single("imagen"), validateSchema(productSchema), createProduct)
productRouter.delete("/:id", authMiddleware,isAdmin, deleteProduct )
// 🔄 Para EDITAR: mandamos productSchema.partial() (vuelve todos los campos opcionales)
productRouter.patch( "/:id", authMiddleware, isAdmin, upload.single("imagen"), validateSchema(productSchema.partial()),updateProduct)

export { productRouter }