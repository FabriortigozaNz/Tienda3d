import { Link } from 'react-router-dom';
import { ShoppingCart, Eye } from 'lucide-react';
import './ProductoCard.css'; // Asegúrate de actualizar este CSS también
import { motion } from "framer-motion";

function ProductoCard({ producto, index = 0 }) {
  const { _id, name, price, image, category } = producto;

  const handleAddToCart = (e) => {
    e.preventDefault();
    console.log(`Agregar al carrito: ${_id}`);
    // Aquí iría tu lógica de context o redux para el carrito
  };

  return (
     <motion.div
      className="product-card"
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.25, 0.1, 0.25, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <div className="product-card-image-wrapper">
        <img src={image?.url} alt={name} className="product-card-image" loading="lazy" />

        <div className="product-card-overlay">
          <motion.div
            className="overlay-buttons"
            initial={{ opacity: 0, y: 12 }}
            whileHover={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            <motion.button
              onClick={handleAddToCart}
              className="icon-btn"
              title="Agregar al carrito"
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.95 }}
            >
              <ShoppingCart size={18} />
            </motion.button>
            <motion.div
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link to={`/productos/${_id}`} className="icon-btn" title="Ver detalles">
                <Eye size={18} />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="product-card-body">
        <span className="product-card-category">{category || '3D Design'}</span>
        <h3 className="product-card-title">{name}</h3>

        <div className="product-card-footer">
          <span className="product-card-price">${price.toLocaleString()}</span>
          <Link to={`/productos/${_id}`} className="product-card-link">
            Ver detalles →
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export default ProductoCard;