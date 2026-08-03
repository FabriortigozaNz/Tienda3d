import { v2 as cloudinary } from 'cloudinary'

export const deleteImage = async (publicId: string) => {
  try {
    await cloudinary.uploader.destroy(publicId)
  } catch (error) {
    console.error("Error al borrar la imagen de Cloudinary:", error)
  }
}
