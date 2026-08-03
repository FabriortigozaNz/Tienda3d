import React from 'react';
import { useCarrito } from '../context/Carrito';
import { Link } from 'react-router-dom';

function CarritoPage() {
  const { carrito, quitarDelCarrito, vaciarCarrito } = useCarrito();

  const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '2rem', fontFamily: 'Arial, sans-serif' }}>
    <h2 style={{ fontSize: '2.5rem', color: '#333', textAlign: 'center', marginBottom: '2rem' }}>🛒 Carrito de compras</h2>
    {carrito.length === 0 ? (
      <p style={{ fontSize: '1.2rem', textAlign: 'center' }}>
        Tu carrito está vacío. <Link to="/productos" style={{ textDecoration: 'none', color: '#007BFF' }}>Ir a productos</Link>
      </p>
    ) : (
      <>
        <ul style={{ listStyleType: 'none', padding: '0' }}>
          {carrito.map(item => (
            <li key={item.id} style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <img src={item.imagen} alt={item.nombre} style={{ width: '120px', height: '120px', objectFit: 'cover', marginRight: '1.5rem', borderRadius: '8px' }} />
              <span style={{ flexGrow: 1, fontSize: '1.1rem', color: '#333' }}>
                {item.nombre} x {item.cantidad} = ${item.precio * item.cantidad}
              </span>
              <button onClick={() => quitarDelCarrito(item.id)} style={{ padding: '0.6rem 1.2rem', backgroundColor: '#FF6347', border: 'none', color: 'white', borderRadius: '6px' }}>Quitar</button>
            </li>
          ))}
        </ul>
  
        <h3 style={{ fontSize: '1.8rem', color: '#333', textAlign: 'right' }}>Total: ${total}</h3>
  
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', marginTop: '2rem' }}>
          <button onClick={vaciarCarrito} style={{ padding: '0.8rem 1.5rem', backgroundColor: '#FF6347', border: 'none', color: 'white', borderRadius: '5px', marginBottom: '1rem' }}>
            Vaciar carrito
          </button>
  
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button style={{ padding: '0.8rem 1.5rem', backgroundColor: '#28a745', border: 'none', color: 'white', borderRadius: '5px' }}>Finalizar compra</button>
            <Link to="/productos">
              <button style={{ padding: '0.8rem 1.5rem', backgroundColor: '#007BFF', border: 'none', color: 'white', borderRadius: '5px' }}>
                Seguir comprando
              </button>
            </Link>
          </div>
        </div>
      </>
    )}
  </div>
  
);
}

export default CarritoPage;