import { NextFunction, Request, Response } from "express"
import { JwtPayload } from "jsonwebtoken"
import jwt from "jsonwebtoken"

interface MyJwtPayload extends
JwtPayload{
    id:string;
    email:string;
    role: "admin" | "user";
}

declare global {
  namespace Express {
    interface Request {
      user?: MyJwtPayload
    }
  }
}

// middleware -> "en el medio de..."
// el token le da acceso por tiempo limitado al usuario luego de verificar que existe
const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  const authHeader = req.headers.authorization
   

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "unauthorized, token is required"
    })
  }
  const token = authHeader.split(" ")[1].trim();
    try {
  //verifica el token y lo tipamps como Myjwtpayload
  const decoded = jwt.verify(token,process.env.JWT_SECRET!)as MyJwtPayload;
   

  if (!decoded.id || !decoded.email || !decoded.role) {
      return res.status(403).json({ message: "Invalid token payload" });
    }


    req.user = decoded
    next()
  } catch (error) {
    const err = error as Error
    res.status(401).json({ success: false, message: err.message })
  }
}

export { authMiddleware }