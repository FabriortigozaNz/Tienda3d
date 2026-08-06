// URL base de la API. En local usa localhost automáticamente; en producción
// (Vercel/Netlify) hay que configurar REACT_APP_API_URL en las variables de
// entorno del hosting, apuntando a la URL real del backend en Render.
export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";