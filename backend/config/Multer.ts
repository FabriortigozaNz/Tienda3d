// config/multer.ts
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from './Cloudinary';

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    return {
      folder: 'productos3D',        // Carpeta donde querés guardar las imágenes
      format: file.mimetype.split('/')[1], // Por ejemplo 'jpeg', 'png', sacado del mime type
      // Opcional: personalizá el nombre público si querés
      // public_id: `${Date.now()}-${file.originalname}`
    };
  }
});

const upload = multer({ storage });

export default upload;
