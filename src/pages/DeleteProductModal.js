import { useState } from "react"
import { useAuth } from "../pages/AuthContext"
import { API_URL } from "../config";

const DeleteProductModal = ({ product, onClose, onSuccess }) => {
  const { token } = useAuth()
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState("")

  const handleDelete = async () => {
    setIsDeleting(true)
    setError("")

    try {
      const response = await fetch(`${API_URL}/api/products/${product._id}`, {
        method: "DELETE",
        headers: {
          authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        onSuccess(product._id)
      } else {
        setError(data.message || "No se pudo eliminar el producto.")
        setIsDeleting(false)
      }
    } catch (err) {
      setError("No se pudo conectar con el servidor. Intente más tarde.")
      setIsDeleting(false)
    }
  }

  return (
    <div className="modal-overlay" style={styles.overlay}>
      <div className="modal-content" style={styles.content}>
        <h3 style={styles.title}>¿Eliminar Producto?</h3>
        
        <p style={styles.text}>
          Estás a punto de borrar definitivamente <strong>{product.name}</strong>.
          Esta acción quitará el registro de la base de datos y destruirá la imagen en Cloudinary.
        </p>

        {error && <p style={styles.error}>⚠️ {error}</p>}

        <div style={styles.actions}>
          <button 
            type="button" 
            onClick={onClose} 
            disabled={isDeleting} 
            style={styles.btnCancel}
          >
            No, cancelar
          </button>
          
          <button 
            type="button" 
            onClick={handleDelete} 
            disabled={isDeleting} 
            style={styles.btnConfirm}
          >
            {isDeleting ? "Eliminando..." : "Sí, eliminar"}
          </button>
        </div>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  content: {
    backgroundColor: "#ffffff",
    padding: "30px",
    borderRadius: "8px",
    maxWidth: "420px",
    width: "90%",
    textAlign: "center",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
  },
  title: {
    margin: "0 0 15px 0",
    color: "#111111",
    fontSize: "18px",
  },
  text: {
    color: "#555555",
    fontSize: "14px",
    lineHeight: "1.5",
    margin: "0 0 20px 0",
  },
  error: {
    color: "#d9534f",
    fontSize: "14px",
    fontWeight: "bold",
    margin: "10px 0",
  },
  actions: {
    display: "flex",
    gap: "12px",
    justifyContent: "center",
  },
  btnCancel: {
    backgroundColor: "#eaeaea",
    color: "#333333",
    border: "none",
    padding: "10px 20px",
    borderRadius: "4px",
    cursor: "pointer",
    fontWeight: "500",
  },
  btnConfirm: {
    backgroundColor: "#d9534f",
    color: "#ffffff",
    border: "none",
    padding: "10px 20px",
    borderRadius: "4px",
    cursor: "pointer",
    fontWeight: "500",
  },
}

export default DeleteProductModal