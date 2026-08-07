import { useState, useEffect } from "react"
import EditProduct from "../pages/editProduct"
import DeleteProductModal from "../pages/DeleteProductModal" 
import { API_URL } from "../config";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      // 🔧 API_URL ya incluye "/api" (ver config.js) — estaba duplicado acá
      // y en producción esto siempre iba a dar 404.
      const response = await fetch(`${API_URL}/products`)

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const data = await response.json();
      console.log("Datos recibidos:", data);

      if (data.data && Array.isArray(data.data)) {
        const ids = data.data.map(p => p._id);
        const uniqueIds = [...new Set(ids)];

        if (ids.length !== uniqueIds.length){
          console.warn("IDs duplicados detectados:", ids)
        }

        setProducts(data.data);
      } else {
        console.error("Estructura de datos inesperada:", data);
        setError("Formato de datos incorrecto");
        setProducts([]);
      }

      setLoading(false);
    } catch (error) {
      console.error("Error al cargar productos:", error);
      setError(error.message);
      setProducts([]);
      setLoading(false);
    }
  };

  // Esta función se ejecuta cuando el modal elimina el producto con éxito de la API
  const handleSuccessDelete = (deletedId) => {
    setProducts(prevProducts => prevProducts.filter(p => p._id !== deletedId));
    setProductToDelete(null); // Cierra el modal automáticamente
  };

  if (loading) {
  return <p>Cargando productos...</p>;
}

  if (editingProduct) {
    return (
      <div>
        <button onClick={() => setEditingProduct(null)}>← Volver a la lista</button>

        <EditProduct 
          product={editingProduct} 
          onSuccess={(updatedProduct) => {
            setProducts(prevProducts => 
              prevProducts.map(p => p._id === updatedProduct._id ? updatedProduct : p)
            );
            setEditingProduct(null);
          }}
        />
      </div>
    );
  }

  return (
    <div>
      <h2>Lista de Productos</h2>

      {/* 🔧 Antes "error" se guardaba pero nunca se mostraba */}
      {error && (
        <p style={{ color: "red" }}>⚠️ No se pudieron cargar los productos: {error}</p>
      )}

      {products.length === 0 ? (
        <p>No hay productos disponibles.</p>
      ) : (
        <div className="products-grid">
          {products.map((product, index) => (
            <div key={`product-${product._id}-${index}`} className="product-card">
              <img 
                src={product.image?.url || 'placeholder.jpg'} 
                alt={product.name}
              />
              <h3>{product.name}</h3>
              <p>Precio: ${product.price}</p>
              <p>Categoría: {product.category}</p>
              <div className="product-actions">
                <button onClick={() => setEditingProduct(product)}>Editar</button>
                {/*  Ahora el botón solo guarda el producto en el estado para abrir el modal */}
                <button onClick={() => setProductToDelete(product)}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/*  RENDERIZAMOS TU MODAL NUEVO ACÁ ABAJO */}
      {productToDelete && (
        <DeleteProductModal 
          product={productToDelete} 
          onClose={() => setProductToDelete(null)} 
          onSuccess={handleSuccessDelete} 
        />
      )}
    </div>
  );
};

export default ProductList;