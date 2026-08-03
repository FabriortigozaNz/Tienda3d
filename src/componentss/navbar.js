import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../pages/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, X, Menu } from 'lucide-react';
import './Navbar.css';

function Navbar({ abrirCarrito, cantidadCarrito = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <motion.nav
        className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <div className="navbar-inner">

          {/* LOGO */}
          <Link to="/" className="navbar-logo" onClick={closeMenu}>
            Tienda<em>3D</em>
          </Link>

          {/* LINKS — desktop */}
          <ul className="navbar-links">
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/productos">Productos</Link></li>
            {user?.role === 'admin' && (
              <li>
                <Link to="/Dashboard" className="navbar-admin-link">
                  Dashboard ↗
                </Link>
              </li>
            )}
          </ul>

          {/* ACCIONES — desktop */}
          <div className="navbar-actions">
            {user ? (
              <button onClick={handleLogout} className="navbar-btn-ghost">
                Cerrar sesión
              </button>
            ) : (
              <>
                <Link to="/login" className="navbar-btn-ghost">Ingresar</Link>
                <Link to="/signup" className="navbar-btn-solid">Registrarse</Link>
              </>
            )}

            <div className="navbar-divider" />

            <motion.button
              className="navbar-cart"
              onClick={abrirCarrito}
              aria-label="Abrir carrito"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ShoppingBag size={16} strokeWidth={1.5} />
              {cantidadCarrito > 0 && (
                <motion.span
                  className="navbar-cart-badge"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  {cantidadCarrito}
                </motion.span>
              )}
            </motion.button>

            {/* HAMBURGER — mobile */}
            <button
              className="navbar-hamburger"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              className="mobile-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMenu}
            />
            <motion.div
              className="mobile-menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div className="mobile-menu-header">
                <span className="navbar-logo">Tienda<em>3D</em></span>
                <button className="navbar-hamburger" onClick={closeMenu} aria-label="Cerrar">
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              <nav className="mobile-menu-links">
                {[
                  { to: '/', label: 'Inicio' },
                  { to: '/productos', label: 'Productos' },
                  ...(user?.role === 'admin' ? [{ to: '/Dashboard', label: 'Dashboard' }] : []),
                ].map((item, i) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 + 0.1, duration: 0.3 }}
                  >
                    <Link to={item.to} onClick={closeMenu} className="mobile-link">
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="mobile-menu-footer">
                {user ? (
                  <button onClick={() => { handleLogout(); closeMenu(); }} className="mobile-btn-logout">
                    Cerrar sesión
                  </button>
                ) : (
                  <>
                    <Link to="/login" onClick={closeMenu} className="mobile-btn-ghost">Ingresar</Link>
                    <Link to="/signup" onClick={closeMenu} className="mobile-btn-solid">Registrarse</Link>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;