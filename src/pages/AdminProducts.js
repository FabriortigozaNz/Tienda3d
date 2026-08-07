import { useState, useEffect } from "react"
import EditProduct from "./EditProduct"
import DeleteProductModal from "./DeleteProductModal"
import { API_URL } from "../config";

const AdminProducts = () => {
  const [products, setProducts] = useState([]) 
  const [productToEdit, setProductToEdit] = useState(null)    // Estado para abrir modal editar
  const [productToDelete, setProductToDelete] = useState(null) // Estado para abrir modal eliminar

  // Traer tus productos de la API al cargar la página
  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then(res => res.json())
      .then(data => setProducts(data.data || data))
      .catch(err => console.error(err))
  }, [])

  // Callback cuando se edita con éxito
  const handleSuccessEdit = (updatedProduct) => {
    setProducts(products.map(p => p._id === updatedProduct._id ? updatedProduct : p))
    setProductToEdit(null) // Cierra el formulario de edición
  }

  // Callback cuando se elimina con éxito
  const handleSuccessDelete = (deletedId) => {
    setProducts(products.filter(p => p._id !== deletedId))
    setProductToDelete(null) // Cierra el modal de confirmación feo
  }

  return (
    <div className="admin-dashboard">
      <h2>Panel de Productos</h2>
      
      <div className="products-list">
        {products.map(prod => (
          <div key={prod._id} className="product-item-row" style={{ display: 'flex', gap: '15px', margin: '10px 0' }}>
            <span><strong>{prod.name}</strong> - ${prod.price} (Stock: {prod.stock})</span>
            
            {/* Botón que activa la EDICIÓN */}
            <button onClick={() => setProductToEdit(prod)}>✏️ Editar</button>
            
            {/* Botón que activa la ELIMINACIÓN */}
            <button onClick={() => setProductToDelete(prod)} style={{ color: 'red' }}>🗑️ Eliminar</button>
          </div>
        ))}
      </div>

      {/* 1️⃣ MODAL DE EDICIÓN (Aparece solo si hay un producto seleccionado para editar) */}
      {productToEdit && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 999 }}>
          <div style={{ background: '#fff', padding: '20px', borderRadius: '8px' }}>
            <EditProduct 
              product={productToEdit} 
              onSuccess={handleSuccessEdit} 
            />
            <button onClick={() => setProductToEdit(null)} style={{ marginTop: '10px' }}>Cerrar Ventana</button>
          </div>
        </div>
      )}

      {/* 2️⃣ MODAL DE ELIMINACIÓN SEPARADO (El que creamos nuevo) */}
      {productToDelete && (
        <DeleteProductModal 
          product={productToDelete} 
          onClose={() => setProductToDelete(null)} 
          onSuccess={handleSuccessDelete} 
        />
      )}
    </div>
  )
}

export default AdminProducts