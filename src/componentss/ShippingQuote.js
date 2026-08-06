import { useState } from "react";
import { API_URL } from "../config";

export default function ShippingQuote({ 
  weight, 
  height, 
  width, 
  length, 
  carrito, 
  destinationZipCode, 
  destinationState,   
  destinationCity,    
  onShippingSelected 
}) {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [cotizacionHecha, setCotizacionHecha] = useState(false);

  const handleCalcularEnvio = async (e) => {
    // Frenamos cualquier comportamiento nativo del formulario de React
    e.preventDefault();
    e.stopPropagation();

    if (!carrito?.length || !destinationZipCode || !destinationState || !destinationCity) {
      return alert("Por favor, completa Código Postal, Provincia y Localidad antes de cotizar.");
    }

    setLoading(true);
    setError(null);
    setRates([]);
    setCotizacionHecha(false);
    setSelectedIndex(null);
    
    onShippingSelected?.(null)

    try {
      console.log("🚀 Frontend disparando fetch directo al backend...");
      
      
        const response = await fetch(`${API_URL}/shipping/quote`,{
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          destinationZipCode,
          destinationState,
          destinationCity,
          items: carrito.map((item) => ({
            productId: item._id,
            quantity: item.cantidad || 1,
          }))
        }),
      });

      const resData = await response.json();
      console.log("📦 Respuesta recibida del backend en el componente:", resData);

      if (response.ok && resData.success) {
        setRates(resData.data || []);
        setCotizacionHecha(true);
      } else {
        setError(resData.message || "No se pudieron obtener tarifas de Envia.com");
      }
    } catch (err) {
      console.error("🔥 Error de red en ShippingQuote:", err);
      setError("Error de conexión con el servidor local.");
    } finally {
      setLoading(false);
    }
  };

  const formatCarrierName = (carrier) => {
    if (carrier === "correoArgentino") return "Correo Argentino";
    if (carrier === "oca") return "OCA";
    if (carrier === "andreani") return "Andreani";
    return String(carrier).toUpperCase();
  };

  const handleSelectRate = (rate, index) => {
    setSelectedIndex(index);

    const servicioTexto = rate.service?.toLowerCase() || "";
    const esSucursal = servicioTexto.includes("sucursal") || rate.serviceType?.toLowerCase() === "branch";
    const tipoEnvio = esSucursal ? "sucursal" : "domicilio";

    onShippingSelected({
      precio: rate.totalPrice,
      carrier: rate.carrier, 
      tipoEnvio: tipoEnvio,
      servicio: rate.service,
      direccionSucursal: esSucursal 
        ? `Sucursal Oficial de ${formatCarrierName(rate.carrier)}` 
        : "",

       sucursal: esSucursal
      ? `Sucursal Oficial de ${formatCarrierName(rate.carrier)}`
      : "",

    });
  };

  return (
    <div className="shipping-quote-box" style={{ padding: "15px", border: "1px solid #e2e8f0", borderRadius: "8px", background: "#f8fafc", margin: "15px 0" }}>
      
      {/* Añadimos type="button" explícito para que no interfiera con react-hook-form */}
      <button
        type="button" 
        onClick={handleCalcularEnvio}
        disabled={loading}
        style={{
          width: "100%",
          padding: "10px",
          background: "#007bff",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          fontWeight: "bold",
          cursor: "pointer",
          marginBottom: cotizacionHecha && rates.length > 0 ? "15px" : "0"
        }}
      >
        {loading ? "Conectando con Envia.com..." : "Calcular métodos de envío"}
      </button>

      {error && <p style={{ color: "red", fontSize: "14px", marginTop: "10px" }}>⚠️ {error}</p>}

      {cotizacionHecha && rates.length > 0 && (
        <div className="shipping-quote-list" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {rates.map((rate, index) => {
            const isSelected = selectedIndex === index;
            const servicioTexto = rate.service?.toLowerCase() || "";
            const esSucursal = servicioTexto.includes("sucursal") || rate.serviceType?.toLowerCase() === "branch";

            return (
              <div
                key={index}
                onClick={() => handleSelectRate(rate, index)}
                style={{
                  border: isSelected ? "2px solid #007bff" : "1px solid #eee",
                  background: isSelected ? "#f0f7ff" : "#fff",
                  padding: "12px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ textTransform: "uppercase" }}>{formatCarrierName(rate.carrier)}</strong>
                  <span style={{ fontSize: "15px", fontWeight: "bold", color: "#28a745" }}>
                    ${rate.totalPrice.toLocaleString("es-AR")}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#666" }}>
                  <span>{rate.service} ({esSucursal ? "Retiro en Sucursal" : "Entrega a Domicilio"})</span>
                  <span>Llega en {rate.deliveryDays} días aprox.</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {cotizacionHecha && rates.length === 0 && !loading && (
        <p style={{ fontSize: "13px", color: "#666", marginTop: "10px" }}>
          No hay opciones de Andreani u OCA disponibles para esta combinación geográfica en Sandbox.
        </p>
      )}
    </div>
  );
}
