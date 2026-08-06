import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { useCarrito } from "../context/Carrito";
import { API_URL } from "../config";

import "./paymentStatus.css";

function PaymentSuccess() {
  const location = useLocation();

  // 🛒 Función para vaciar carrito
  const { limpiarCarrito } = useCarrito();

  // 📌 Obtener parámetros que devuelve Mercado Pago
  const params = new URLSearchParams(location.search);
  const paymentId = params.get("payment_id");
  const externalReference = params.get("external_reference");

  // 🔧 "cargando" | "approved" | "pending" | "rejected" | "cancelled" | "error"
  // Ya no se confía en el "status" de la URL (se puede editar a mano) —
  // se le pregunta al backend cuál es el estado real guardado en la orden.
  const [estadoReal, setEstadoReal] = useState("cargando");

  // 🧹 Vaciar carrito cuando entra a esta pantalla
  useEffect(() => {
    limpiarCarrito();
  }, [limpiarCarrito]);

  useEffect(() => {
    if (!externalReference) {
      setEstadoReal("error");
      return;
    }

     fetch(`${API_URL}/orders/status/${externalReference}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setEstadoReal(data.data.paymentStatus);
        } else {
          setEstadoReal("error");
        }
      })
      .catch(() => setEstadoReal("error"));
  }, [externalReference]);

  return (
    <div className="payment-status success">
      {estadoReal === "cargando" && (
        <h2>Confirmando tu pago...</h2>
      )}

      {estadoReal === "approved" && (
        <>
          <h2>🎉 ¡Pago aprobado!</h2>
          <p>Gracias por tu compra. Tu pedido fue procesado correctamente.</p>
        </>
      )}

      {estadoReal === "pending" && (
        <>
          <h2>⏳ Tu pago está siendo confirmado</h2>
          <p>Mercado Pago todavía está procesando este pago. Te vamos a avisar por email en cuanto se confirme.</p>
        </>
      )}

      {(estadoReal === "rejected" || estadoReal === "cancelled") && (
        <>
          <h2>⚠️ No pudimos confirmar este pago</h2>
          <p>Según nuestros registros, este pago no fue aprobado. Si creés que es un error, contactanos con tu número de referencia.</p>
        </>
      )}

      {estadoReal === "error" && (
        <>
          <h2>No pudimos verificar tu pago</h2>
          <p>Guardá tu número de referencia y contactanos si no recibís la confirmación por email.</p>
        </>
      )}

      {/* Información del pago */}
      <div className="payment-info">
        <p>
          <strong>ID Pago:</strong>{" "}
          {paymentId || "No disponible"}
        </p>

        <p>
          <strong>Referencia:</strong>{" "}
          {externalReference || "No disponible"}
        </p>
      </div>

      <Link to="/" className="btn-home">
        Volver al inicio
      </Link>
    </div>
  );
}

export default PaymentSuccess;