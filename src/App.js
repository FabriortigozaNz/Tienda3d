import React, { useState } from 'react'
import Navbar from './componentss/navbar';
import { BrowserRouter, Routes, Route, useLocation, Router } from 'react-router-dom';
import Home from './pages/home';
import Login from './pages/login';
import Productos from './pages/productos';
import Dashboard from './pages/Dashboard.js';
import ProductoDetalle from './pages/ProductoDetalle';
import CarritoSlide from './componentss/carrito/CarritoSlide.js';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import SignUp from './pages/signup.js';
import './style/responsive.css';
import { AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { AuthProvider } from './pages/AuthContext.js';
import CheckoutEmail from './pages/checkoutEmail';
import Checkout from './pages/checkout';
import CheckoutShipping from './pages/checkoutShipping.js';
import CheckoutPayment from './pages/checkoutPayment.js';
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailure from "./pages/PaymentFailure";
import PaymentPending from "./pages/PaymentPending";



function AppRoutes() {
  const location = useLocation();

useEffect(() => {
    document.body.classList.add('motion-disable-scroll');
    const timer = setTimeout(() => {
      document.body.classList.remove('motion-disable-scroll');
    }, 500); // mismo tiempo que la transición

    return () => clearTimeout(timer);
  }, [location]);

  return (
     <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/productos/:id" element={<ProductoDetalle />} />
         <Route path="/Dashboard" element={<Dashboard />} />
         <Route path="/checkout" element={<Checkout/>} />
         <Route path="/checkout/email" element={<CheckoutEmail />} />
         <Route path="/checkoutShipping" element={<CheckoutShipping />} />
         <Route path="/checkout/payment" element={<CheckoutPayment />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-failure" element={<PaymentFailure />} />
        <Route path="/payment-pending" element={<PaymentPending />} />
        
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  const [mostrarCarrito, setMostrarCarrito] = useState(false);

  return (
    <BrowserRouter>
      <AuthProvider>  {/* ✅ El provider envuelve toda la app */}
        <CarritoSlide
          abierto={mostrarCarrito}
          cerrar={() => setMostrarCarrito(false)}
        />
        <Navbar abrirCarrito={() => setMostrarCarrito(true)} />
        <AppRoutes />
        <ToastContainer position="top-right" autoClose={2000} />
      </AuthProvider>
    </BrowserRouter>
  );
}


export default App;
