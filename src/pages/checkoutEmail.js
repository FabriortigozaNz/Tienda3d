import React, { useState } from 'react';
import { useAuth } from '../pages/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Shield, Clock, Truck, Star } from 'lucide-react';
import './checkoutEmail.css';

function CheckoutEmail() {
  const { checkoutEmail, setCheckoutEmail } = useAuth();
  const [email, setEmail] = useState(checkoutEmail || '');
  const [isValidEmail, setIsValidEmail] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleEmailChange = (e) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    setIsValidEmail(validateEmail(newEmail));
  };

  const handleContinue = () => {
    if (isValidEmail) {
      setCheckoutEmail(email);
      navigate('/checkout');
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="checkout-email-container">
      <div className="checkout-email-card-wrapper">
        <button onClick={handleGoBack} className="back-button">
          <ArrowLeft className="icon" />
          Volver al carrito
        </button>

        <div className="checkout-card">
          <div className="card-header">
            <div className="mail-icon-wrapper">
              <Mail className="mail-icon" />
            </div>
            <h1 className="card-title">FINALIZAR COMPRA</h1>
            <p className="card-subtitle">
              Por favor, ingresa tu mail para continuar la compra.<br />
              <span className="highlight">Rápido. Fácil. Seguro.</span>
            </p>
          </div>

          <div className="email-input-wrapper">
            <input
              type="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="su@correo.com"
              className={`email-input ${email && !isValidEmail ? 'invalid' : ''} ${isValidEmail ? 'valid' : ''}`}
            />
            {email && (
              <div className={`email-status ${isValidEmail ? 'status-valid' : 'status-invalid'}`}>
                {isValidEmail ? '✓' : '✗'}
              </div>
            )}
          </div>

          <button
            onClick={handleContinue}
            disabled={!isValidEmail}
            className={`continue-button ${!isValidEmail ? 'disabled' : ''}`}
          >
            FINALIZAR COMPRA
          </button>

          <div className="benefits-section">
            <p>Guardamos tu correo electrónico de manera 100% segura para:</p>
            <ul>
              <li><Star className="benefit-icon" /> Identificar tu perfil</li>
              <li><Mail className="benefit-icon" /> Notificar sobre los estados de tu compra</li>
              <li><Clock className="benefit-icon" /> Guardar el historial de compras</li>
              <li><Truck className="benefit-icon" /> Facilitar el proceso de compras</li>
            </ul>
          </div>

          <div className="security-info">
            <Shield className="security-icon" />
            Protegido con encriptación SSL
          </div>
        </div>

        <div className="back-to-cart">
          <button onClick={handleGoBack} className="back-link">
            Volver a carrito
          </button>
        </div>
      </div>
    </div>
  );
}

export default CheckoutEmail;