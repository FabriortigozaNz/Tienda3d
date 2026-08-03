import React , { useState }  from 'react';
import { useAuth } from '../pages/AuthContext';
import { useCarrito } from '../context/Carrito';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Shield } from 'lucide-react';
import './checkout.css';

function Checkout() {
  const { user, checkoutEmail, isAuthenticated } = useAuth();
  const { carrito } = useCarrito();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("");
  const [dni, setDni] = useState("");

  const total = carrito.reduce((acc, item) => acc + item.price * item.cantidad, 0);
  const subtotal = total;
  const shipping = 0; // Envío gratis por ahora
  const finalTotal = subtotal + shipping;

  const handleGoBack = () => {
    navigate(-1);
  };

  if (carrito.length === 0) {
    navigate('/');
    return null;
  }
  const handleProceedToShipping = () => {
    navigate("/checkoutShipping", {
      state: { nombre,apellido,telefono,dni}
    });
  };

  return (
     <div className="checkout-container">
      <div className="checkout-wrapper">
        <div className="checkout-header">
          <button onClick={handleGoBack} className="checkout-back-button">
            <ArrowLeft className="icon" /> Volver
          </button>
          <h1 className="checkout-title">Checkout</h1>
        </div>

        <div className="checkout-grid">
          {/* Información del cliente */}
          <div className="checkout-info">
            <div className="checkout-card">
              <div className="checkout-card-header">
                <h2>Información del cliente</h2>
              </div>
              <div className="checkout-customer-info">
                <div>
                  <label>Email</label>
                  <div className="checkout-email-display">
                    <Mail className="checkout-email-icon" />
                    <span>{isAuthenticated ? user?.email : checkoutEmail}</span>
                    {!isAuthenticated && <span className="checkout-badge">Invitado</span>}
                  </div>
                </div>
                {!isAuthenticated && (
                  <div className="checkout-login-suggestion">
                    ¿Ya tienes cuenta?
                    <button onClick={() => navigate('/login')}>Inicia sesión</button>
                  </div>
                )}
              </div>

              {/* Campos de nombre/apellido/teléfono/DNI */}
              <div className="checkout-shipping-grid">
                <input 
                  type="text" 
                  placeholder="Nombre" 
                  value={nombre} 
                  onChange={e => setNombre(e.target.value)}
                />
                <input 
                  type="text" 
                  placeholder="Apellido" 
                  value={apellido} 
                  onChange={e => setApellido(e.target.value)}
                />
                <input 
                  type="text" 
                  placeholder="Teléfono" 
                  value={telefono} 
                  onChange={e => setTelefono(e.target.value)}
                />
                <input 
                  type="text" 
                  placeholder="DNI" 
                  value={dni} 
                  onChange={e => setDni(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Resumen del pedido */}
          <div className="checkout-summary">
            <div className="checkout-card">
              <h2>Resumen del pedido</h2>
              <div className="checkout-products">
                {carrito.map(item => (
                  <div key={item._id} className="checkout-product-item">
                    <img src={item.image?.url} alt={item.name} />
                    <div className="checkout-product-info">
                      <p>{item.name}</p>
                      <p className="qty">Cantidad: {item.cantidad}</p>
                    </div>
                    <p className="price">${(item.price * item.cantidad).toLocaleString()}</p>
                  </div>
                ))}
              </div>

              <div className="checkout-totals">
                <div><span>Subtotal</span><span>${subtotal.toLocaleString()}</span></div>
                <div><span>Envío</span><span className="free">Gratis</span></div>
                <div className="checkout-total"><span>Total</span><span>${finalTotal.toLocaleString()}</span></div>
              </div>

              <button className="checkout-pay-button" onClick={handleProceedToShipping}>
                Proceder al pago
              </button>

              <div className="checkout-security">
                <Shield className="security-icon" />
                <span>Compra 100% segura — Tus datos están protegidos con encriptación SSL</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
