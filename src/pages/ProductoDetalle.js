import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCarrito } from '../context/Carrito';
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { Minus, Plus, ShoppingCart, ArrowLeft } from 'lucide-react';
import { API_URL } from "../config";
import './ProductoDetalle.css';








const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.25, 0.1, 0.25, 1] },
});

function ProductoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agregarAlCarrito } = useCarrito();
  const [producto, setProducto] = useState(null);
  const [productosRelacionados, setProductosRelacionados] = useState([]);
  const [cantidad, setCantidad] = useState(1);

  const [zipCode, setZipCode] = useState("");
  const [shippingInfo, setShippingInfo] = useState(null);
  const [loadingShipping, setLoadingShipping] = useState(false);


  useEffect(() => {
  window.scrollTo(0, 0);
}, [id]);


  useEffect(() => {
    const cargar = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products/${id}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setProducto(data.data);
        setCantidad(1);
        

        const rel = await fetch(`${API_URL}/api/products?category=${data.data.category}`);
        const relData = await rel.json();
        setProductosRelacionados(relData.data.filter((p) => p._id !== id));
      } catch (e) {
        console.error(e);
      }
    };
    cargar();
  }, [id]);

  if (!producto) {
    return (
      <div className="detalle-loading">
        <div className="loading-shimmer" />
        <div className="loading-shimmer loading-shimmer--info" />
      </div>
    );
  }

  const handleAgregar = () => {
    agregarAlCarrito({ ...producto, cantidad });
    toast.success('Producto agregado al carrito');
  };

  const calculateShipping = async () => {
  if (!zipCode) {
    toast.error("Ingrese un código postal");
    return;
  }

  try {
    setLoadingShipping(true);

    const response = await fetch(
      "http://localhost:3000/api/shipping/quote",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          destinationZipCode: zipCode,
          items: [
            {
              productId: producto._id,
              quantity: cantidad,
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (data.success) {
      setShippingInfo(data.data);
    } else {
      toast.error("No se pudo calcular el envío");
    }
  } catch (error) {
    console.error(error);
    toast.error("Error al cotizar envío");
  } finally {
    setLoadingShipping(false);
  }
};

  return (
    <motion.div
      className="producto-detalle"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* BREADCRUMB */}
      <motion.div className="breadcrumb" {...fadeUp(0)}>
        <button onClick={() => navigate(-1)} className="breadcrumb-btn">
          <ArrowLeft size={15} />
          Volver
        </button>
      </motion.div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="detalle-contenido">

        {/* IMAGEN */}
        <motion.div
            className="detalle-imagen"
  initial={{ opacity: 0, scale: 0.98 }}
  animate={{ opacity: 1, scale: 1 }}
  transition={{
    duration: 0.5,
    ease: [0.25, 0.1, 0.25, 1]
  }}
>


  <img
    src={producto.image?.url}
    alt={producto.name}
          />
        </motion.div>

        {/* INFO */}
        <div className="detalle-info">
          <motion.span className="detalle-categoria" {...fadeUp(0.1)}>
            {producto.category}
          </motion.span>

          <motion.h1 className="detalle-titulo" {...fadeUp(0.18)}>
            {producto.name}
          </motion.h1>

          <motion.div className="precio-box" {...fadeUp(0.24)}>
            <span className="precio">${producto.price.toLocaleString()}</span>
            <span className="precio-tachado">${(producto.price * 1.2).toLocaleString()}</span>
            <span className="oferta">17% OFF</span>
          </motion.div>

          <motion.p className="descripcion" {...fadeUp(0.3)}>
            {producto.description}
          </motion.p>

          <motion.span className="stock" {...fadeUp(0.36)}>
            {producto.stock > 0
              ? `${producto.stock} unidades disponibles`
              : 'Sin stock'}
          </motion.span>

          <motion.div className="cantidad-box" {...fadeUp(0.4)}>
            <motion.button
              onClick={() => setCantidad((p) => Math.max(1, p - 1))}
              disabled={cantidad <= 1 || producto.stock === 0}
              className="qty-btn"
              whileTap={{ scale: 0.9 }}
            >
              <Minus size={14} />
            </motion.button>
            <span className="qty-num">
              {producto.stock === 0 ? 0 : cantidad}
            </span>
            <motion.button
              onClick={() => setCantidad((p) => Math.min(producto.stock, p + 1))}
              disabled={cantidad >= producto.stock || producto.stock === 0}
              className="qty-btn"
              whileTap={{ scale: 0.9 }}
            >
              <Plus size={14} />
            </motion.button>
          </motion.div>

          <motion.span className="subtotal" {...fadeUp(0.44)}>
  Subtotal:{' '}
  <strong>
    ${(producto.price * (producto.stock === 0 ? 0 : cantidad)).toLocaleString()}
  </strong>
</motion.span>

<div className="shipping-box">
  <h3>📦 Medios de envío</h3>

  <div className="shipping-form">
    <input
      type="text"
      placeholder="Ingrese su código postal"
      value={zipCode}
      onChange={(e) => setZipCode(e.target.value)}
    />

    <button
      type="button"
      onClick={calculateShipping}
    >
      Calcular
    </button>
  </div>

  {loadingShipping && (
    <p className="shipping-loading">
      Cotizando envío...
    </p>
  )}

  {shippingInfo && (
    <div className="shipping-result">
      <div className="shipping-card">
        <h4>🚚 Envío a domicilio</h4>

        <p>
          Código Postal: {shippingInfo.destinationZipCode}
        </p>

        <p>
          Peso total: {shippingInfo.totalWeight} kg
        </p>

        <p>
          Valor declarado: $
          {shippingInfo.declaredValue.toLocaleString()}
        </p>

        <p className="shipping-price">
          Costo estimado:
          <strong>
            {" "}
            $
            {Math.round(
              shippingInfo.totalWeight * 5000 + 2500
            ).toLocaleString()}
          </strong>
        </p>
      </div>
    </div>
  )}
</div>

<motion.button
  
>

</motion.button>

          <motion.button
            onClick={handleAgregar}
            className="btn-agregar"
            disabled={producto.stock === 0}
            {...fadeUp(0.5)}
            whileHover={producto.stock > 0 ? { y: -3, boxShadow: '0 12px 32px rgba(28,27,25,0.2)' } : {}}
            whileTap={producto.stock > 0 ? { scale: 0.98 } : {}}
          >
            <ShoppingCart size={18} />
            {producto.stock === 0 ? 'Sin stock disponible' : 'Agregar al carrito'}
          </motion.button>
        </div>
      </div>

      {/* PRODUCTOS RELACIONADOS */}
      {productosRelacionados.length > 0 && (
        <div className="relacionados">
          <motion.div
            className="relacionados-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="relacionados-label">También te puede gustar</span>
            <h2 className="relacionados-titulo">Productos <em>relacionados</em></h2>
            <div className="relacionados-line" />
          </motion.div>

          <div className="grid-relacionados">
            {productosRelacionados.slice(0, 3).map((p, i) => (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <Link to={`/productos/${p._id}`} className="card-relacionado">
                  <div className="rel-img-wrap">
                    <img src={p.image?.url} alt={p.name} loading="lazy" />
                  </div>
                  <div className="rel-body">
                    <span className="rel-cat">{p.category}</span>
                    <h3 className="rel-name">{p.name}</h3>
                    <span className="rel-precio">${p.price.toLocaleString()}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default ProductoDetalle;