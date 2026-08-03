import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./checkoutPayment.css";

const CheckoutPayment = () => {
  const [initPoint, setInitPoint] = useState("");
  const location = useLocation();
  const { orderId } = location.state || {};

  // 🔧 TODO antes de deployar: mover a variable de entorno real
  // (ej. import.meta.env.VITE_API_URL en Vite, o process.env.REACT_APP_API_URL en CRA).
  // El chequeo "if (!API_URL)" de abajo nunca se dispara mientras esto siga hardcodeado.
  const API_URL = "http://localhost:3000/api";
  console.log("API_URL:", API_URL);

  useEffect(() => {
    // 🔧 En desarrollo, React StrictMode monta/desmonta/remonta una vez y
    // duplica este efecto (por eso veías dos "Preferencia creada" en el log).
    // Esta bandera evita que la respuesta del primer llamado (obsoleto)
    // pise el estado después de que el efecto ya se volvió a ejecutar.
    let cancelado = false;

    const fetchPreference = async () => {
      if (!orderId) {
        console.error("❌ No se recibió orderId");
        return;
      }

      if (!API_URL) {
        console.error("❌ REACT_APP_API_URL no está definida");
        return;
      }

      try {
        console.log("👉 llamando backend con orderId:", orderId);

        const res = await fetch(`${API_URL}/mp/create-preference`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ orderId }),
        });

        const data = await res.json();
        console.log("👉 data:", data);

        if (cancelado) return;

        if (res.ok) {
          setInitPoint(data.init_point);
        } else {
          console.error("Error al crear la preferencia:", data.message);
        }
      } catch (error) {
        if (!cancelado) console.error("🔥 error:", error);
      }
    };

    fetchPreference();

    return () => {
      cancelado = true;
    };
  }, [orderId, API_URL]);

  return (
    <div className="payment-container">
      <h2 className="payment-title">Pago</h2>

      {initPoint ? (
        <a
          href={initPoint}
          target="_blank"
          rel="noopener noreferrer"
          className="payment-button"
        >
          Pagar con Mercado Pago
        </a>
      ) : (
        <p>Cargando botón de pago...</p>
      )}
    </div>
  );
};

export default CheckoutPayment;