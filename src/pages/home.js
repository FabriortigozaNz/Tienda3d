import { Link } from 'react-router-dom';
import ProductoCard from '../componentss/ProductoCard';
import './home.css'; 
import { motion } from 'framer-motion';
import { useState, useEffect } from "react";
import { Zap, Award, Truck, Palette, ArrowRight, Layers, Coffee, Cpu } from 'lucide-react';
import { API_URL } from "../config";



const categories = [
  {
    id: "lamparas",
    label: "Lámparas",
    description: "Diseños únicos que transforman la luz en arte.",
    icon: Zap,
    image:
      "https://images.pexels.com/photos/1125136/pexels-photo-1125136.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: "menaje",
    label: "Menaje",
    description: "Vasos, bowls y accesorios para tu hogar.",
    icon: Coffee,
    image:
      "https://images.pexels.com/photos/3735149/pexels-photo-3735149.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    id: "prototipado",
    label: "Prototipado",
    description: "Llevamos tus ideas del boceto a la realidad.",
    icon: Cpu,
    image:
      "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
];

const values = [
  {
    icon: Award,
    title: "Calidad Premium",
    description: "Filamentos certificados PLA, PETG y Resina.",
  },
  {
    icon: Truck,
    title: "Envío Rápido",
    description: "Despachos en 48–72 hs con seguimiento real.",
  },
  {
    icon: Palette,
    title: "Personalización",
    description: "Adaptamos cualquier diseño a tu color favorito.",
  },
  {
    icon: Layers,
    title: "Materiales Pro",
    description: "Trabajamos con materiales seguros y resistentes.",
  },
];

const heroTitleVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const heroLineVariants = {
  hidden: {
    opacity: 0,
    y: 32,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      delay: i * 0.1,
    },
  }),
};

function SectionHeader({ label, title, accent }) {
  return (
    <header className="section-header">
      <span className="subtitle">{label}</span>

      <h2 className="titulo-seccion">
        {title} <span className="thin">{accent}</span>
      </h2>

      <div className="header-line"></div>
    </header>
  );
}

function Home() {
  const [productosDestacados, setProductosDestacados] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  fetch(`${API_URL}/api/products`)
    .then((res) => {
      if (!res.ok) throw new Error('Error al obtener productos');
      return res.json();
    })
    .then((data) => {
      setProductosDestacados(data.data);
      setLoading(false);
    })
    .catch((error) => {
      console.error('Error al obtener productos:', error);
      setLoading(false);
    });
}, []);
  const heroProduct = productosDestacados[0];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
      
      {/* 1. HERO */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="hero-eyebrow">Impresión 3D</span>
            <motion.h1
  className="hero-title"
  variants={heroTitleVariants}
  initial="hidden"
  animate="visible"
>
  <motion.span
    className="hero-line"
    variants={heroLineVariants}
  >
    Objetos que
  </motion.span>

  <motion.span
    className="hero-line"
    variants={heroLineVariants}
  >
    desafían lo
  </motion.span>

  <motion.span
    className="hero-line hero-accent"
    variants={heroLineVariants}
  >
    ordinario
  </motion.span>
</motion.h1>
            <p className="hero-subtitle">Lámparas y piezas fabricadas con precisión Prototipos, utillajes y piezas funcionales</p>
            <div className="hero-cta-group">
              <Link to="/productos" className="btn btn-primary">Explorar Colección <ArrowRight size={16} /></Link>
              <Link to="/productos" className="btn btn-ghost">Ver Todo</Link>
            </div>
          </div>

          <div className="hero-visual">
            {heroProduct && (
              <div className="hero-product-card">
                <div className="hero-product-badge">Más vendido</div>
                <img src={heroProduct.image?.url} alt={heroProduct.name} className="hero-product-img" />
                <div className="hero-product-info">
                  
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. CATEGORÍAS (NUESTROS SERVICIOS) */}
      <section className="section categories-section">
        <div className="section-inner">
          <SectionHeader
  label="Líneas de diseño"
  title="Nuestros"
  accent="Servicios"
/>
          
          <div className="categories-grid">
            {categories.map((cat, i) => (
              <motion.div key={cat.id} className="category-card" variants={fadeUp} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <div className="category-card-img-wrapper">
                  <img src={cat.image} alt={cat.label} className="category-card-img" />
                </div>
                <div className="category-card-body">
                  <h3 className="category-card-title">{cat.label}</h3>
                  <p className="category-card-desc">{cat.description}</p>
                  <Link to="/productos" className="category-card-link">Ver más <ArrowRight size={14} /></Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PRODUCTOS DESTACADOS */}
      <section className="section featured-section">
        <div className="section-inner">
          <SectionHeader
  label="Selección Premium"
  title="Productos"
  accent="Destacados"
/>

          {loading ? (
  <div className="loading-grid">
    {[...Array(4)].map((_, i) => (
      <div key={i} className="skeleton-card" />
    ))}
  </div>
) : (
  <div className="products-grid">
    {productosDestacados.slice(0, 4).map((producto, index) => (
      <ProductoCard
        key={producto._id}
        producto={producto}
        index={index}
      />
    ))}
  </div>
)}
          <div className="featured-cta">
            <Link to="/productos" className="btn btn-primary">Ver todos los productos</Link>
          </div>
        </div>
      </section>

      {/* 4. VALORES */}
      <section className="section values-section">
        <div className="section-inner">
          <div className="values-grid">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="value-card">
                  <div className="value-icon"><Icon size={22} /></div>
                  <h3 className="value-title">{v.title}</h3>
                  <p className="value-desc">{v.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="footer-logo">Tienda3D</span>
            <p className="footer-tagline">
              Impresión 3D de autor — Objetos únicos fabricados capa a capa con precisión y diseño.
            </p>
            <div className="footer-socials">
              <div className="social-placeholder">Instagram</div>
              <div className="social-placeholder">WhatsApp</div>
            </div>
          </div>

          <div className="footer-links">
            <div className="footer-col">
              <h4>Tienda</h4>
              <Link to="/productos">Todos los productos</Link>
              <Link to="/productos">Lámparas</Link>
              <Link to="/productos">Menaje</Link>
            </div>
            <div className="footer-col">
            import { Link } from "react-router-dom";

            <h4>Información</h4>
            <Link to="/materiales">Materiales</Link>
            <Link to="/envios">Envíos</Link>
            <Link to="/garantia">Garantía</Link>
            </div>
            <div className="footer-col">
              <h4>Contacto</h4>
              <a href="mailto:hola@tienda3d.com">hola@tienda3d.com</a>
              <span>Formosa, Argentina</span>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <div className="footer-bottom-inner">
            <p>© {new Date().getFullYear()} Tienda3D. Todos los derechos reservados.</p>
            <p>Diseño y Fabricación Digital</p>
          </div>
        </div>
      </footer>
    </motion.div>
  );
}

export default Home;