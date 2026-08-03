// src/hooks/useShipping.js
import { useState, useCallback } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

export function useShipping() {
  const [rates, setRates]         = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);

  const cotizar = useCallback(async (params) => {
    setLoading(true);
    setError(null);
    setRates([]);

    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:3000/api/shipping/quote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
              items: params.items,
              destinationZipCode: params.destinationZipCode,
              destinationState: params.destinationState,
              destinationCity: params.destinationCity,
               packageDetails: params.packageDetails
  }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Error al cotizar envío");
      }

       // Envia.com (según nuestro controlador nuevo) devuelve las tarifas en data.data
      const tarifas = data.data || [];
      setRates(tarifas);
      return tarifas;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Dejamos las variables limpias sin la lógica obsoleta de sucursales independientes
  return { rates, loading, error, cotizar };
}