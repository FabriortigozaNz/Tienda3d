import ProductoCard from '../componentss/ProductoCard';
import { useState, useEffect } from "react";
import { motion } from 'framer-motion';
import { Layers,} from 'lucide-react';
import { API_URL } from "../config";
import './productos.css';

function Productos() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${API_URL}/api/products`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then((res) => {
        if (!res.ok) throw new Error('No autorizado');
        return res.json();
      })
      .then((data) => {
        setProductos(data.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error al obtener productos:", error);
        setLoading(false);
      });
  }, []);
  
   if (loading) {
    return <p>Cargando productos...</p>;
  }


  return (
    <motion.div 
      className='productos-page'
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header de la página */}
      <header className="productos-header">
        <div className="header-content">
          <motion.span 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="subtitle"
          >
            Explora la colección
          </motion.span>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className='titulo-principal'
          >
            Catálogo <span className="thin">Principal</span>
          </motion.h1>
          <div className="header-line"></div>
        </div>
      </header>

      <div className='productos-container'>
        {/* Barra de utilidades (Filtros visuales) */}
        <div className="catalog-toolbar">
          <div className="filter-group">
            <button className="filter-btn active">Todos</button>
            <button className="filter-btn">Lámparas</button>
            <button className="filter-btn">Decoración</button>
          </div>
          <div className="results-count">
            <Layers size={16} />
            <span>{productos.length} Objetos encontrados</span>
          </div>
        </div>
    
        <div className='productos-grid'>
          {productos.map((producto, index) => (
            <ProductoCard key={producto._id} producto={producto} index={index} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default Productos;