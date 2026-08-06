import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../pages/AuthContext";
import { useCarrito } from "../context/Carrito";
import ShippingQuote from "../componentss/ShippingQuote";
import { API_URL } from "../config";
import "./checkoutShipping.css";

const CheckoutShipping = () => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      tipoEnvio: "domicilio", // opción por defecto
    },
  });

  const navigate = useNavigate();
  const location = useLocation();
  const { user, checkoutEmail } = useAuth();
  const { carrito } = useCarrito();

  // Datos que vienen de Checkout
  const { nombre, apellido, telefono, dni } = location.state || {};

  const [provincias, setProvincias] = useState([]);
  const [ciudades, setCiudades] = useState([]);

  // Estado local para guardar la tarifa seleccionada
  const [shippingCost, setShippingCost] = useState(0);

  const provinciaSeleccionada = watch("provincia");
  const tipoEnvio = watch("tipoEnvio");
  const ciudadSeleccionada = watch("ciudad");
  const codigoPostalSeleccionado = watch("codigoPostal");

  // ⚡ Cálculo del peso total en gramos
  const totalPesoGrams = carrito.reduce((acc, item) => {
    const pesoProducto = item.shipping?.weight || item.weight || 500;
    return acc + pesoProducto * (Number(item.cantidad) || 1);
  }, 0);

  // ⚡ Subtotal de productos (usa "cantidad", igual que el resto del componente)
  const subtotalProductos = carrito.reduce(
    (acc, item) => acc + item.price * (Number(item.cantidad) || 1),
    0
  );

  // Prellenar los campos con los datos que vienen de Checkout
  useEffect(() => {
    if (nombre) setValue("nombre", nombre);
    if (apellido) setValue("apellido", apellido);
    if (telefono) setValue("telefono", telefono);
    if (dni) setValue("dni", dni);
  }, [nombre, apellido, telefono, dni, setValue]);

  // Cargar todas las provincias al iniciar
  useEffect(() => {
    fetch("https://apis.datos.gob.ar/georef/api/provincias")
      .then((res) => res.json())
      .then((data) => {
        if (data.provincias) {
          setProvincias(data.provincias.map((p) => p.nombre).sort());
        }
      })
      .catch((err) => console.error("Error cargando provincias:", err));
  }, []);

  // Cargar localidades según la provincia seleccionada
  useEffect(() => {
    if (provinciaSeleccionada) {
      fetch(
        `https://apis.datos.gob.ar/georef/api/localidades?provincia=${encodeURIComponent(
          provinciaSeleccionada
        )}&max=5000`
      )
        .then((res) => res.json())
        .then((data) => {
          if (data.localidades) {
            setCiudades(data.localidades.map((l) => l.nombre).sort());
          }
        })
        .catch((err) => console.error("Error cargando localidades:", err));
    }
  }, [provinciaSeleccionada]);

  // 🔥 Recibe la selección del cotizador y la vuelca en react-hook-form.
  // Usa las claves que ShippingQuote realmente envía: precio, carrier,
  // tipoEnvio, servicio, direccionSucursal.
  const handleShippingSelected = (selection) => {
    if (!selection) {
    setShippingCost(0);

    setValue("tipoEnvio", "domicilio");
    setValue("correo", "");
    setValue("sucursal", "");
    setValue("direccionSucursal", "");

    return;
  }

  setShippingCost(selection.precio);

  setValue("tipoEnvio", selection.tipoEnvio);
  setValue("correo", selection.carrier);

  if (selection.tipoEnvio === "sucursal") {
    setValue("sucursal", selection.servicio || "Sucursal Estándar");
    setValue("direccionSucursal", selection.direccionSucursal || "");
  } else {
    setValue("sucursal", "");
    setValue("direccionSucursal", "");
  }
};

  const onSubmit = async (data) => {
    console.log("Datos de envío originales:", data);

    const items = carrito.map((item) => ({
      product: item._id,
      name: item.name,
      quantity: Number(item.cantidad) || 1,
      price: Number(item.price) || 0,
      shipping: { weight: item.shipping?.weight || item.weight || 500 }
    }));

    const totalAmount = subtotalProductos + shippingCost;

    const externalReference = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const userEmail = user?.email || checkoutEmail;

    const payloadParaBackend = {
      shipping: {
        ...data,
        email: userEmail,
        shippingPrice: shippingCost
      },
      email: userEmail,
      externalReference,
      items,
      totalAmount
    };

    console.log("🚀 Enviando este payload al backend:", payloadParaBackend);

    try {
      const res = await fetch("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadParaBackend),
      });

      const savedShipping = await res.json();

      console.log("Respuesta del backend:", savedShipping);

      if (res.ok) {
        navigate("/checkout/payment", {
          state: { orderId: savedShipping.orderId },
        });
      } else {
        console.error("Error guardando datos de envío:", savedShipping);
      }
    } catch (error) {
      console.error("Error al enviar los datos de envío:", error);
    }
  };

  return (
    <div className="checkout-shipping-container">
      <div className="checkout-card">
        <h2>Datos de envío</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="checkout-form">
          {/* Datos Personales */}
          <div className="form-group">
            <label>Nombre</label>
            <input type="text" {...register("nombre", { required: "Obligatorio" })} className={errors.nombre ? "error" : ""} />
          </div>

          <div className="form-group">
            <label>Apellido</label>
            <input type="text" {...register("apellido", { required: "Obligatorio" })} className={errors.apellido ? "error" : ""} />
          </div>

          <div className="form-group">
            <label>Teléfono</label>
            <input type="text" {...register("telefono", { required: "Obligatorio" })} className={errors.telefono ? "error" : ""} />
          </div>

          <div className="form-group">
            <label>DNI</label>
            <input type="text" {...register("dni", { required: "Obligatorio" })} className={errors.dni ? "error" : ""} />
          </div>

          {/* Inputs ocultos de control logístico */}
          <input type="hidden" {...register("tipoEnvio")} />
          <input type="hidden" {...register("correo")} />

          {/* Formulario de Ubicación Geográfica */}
          <div className="form-group">
            <label>Código Postal</label>
            <input
              type="text"
              {...register("codigoPostal", { required: "Obligatorio" })}
              className={errors.codigoPostal ? "error" : ""}
            />
          </div>

          <div className="form-group">
            <label>Provincia</label>
            <select {...register("provincia", { required: "Obligatorio" })} className={errors.provincia ? "error" : ""}>
              <option value="">--Seleccione Provincia--</option>
              {provincias.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Ciudad / Localidad</label>
            <select
              {...register("ciudad", { required: "Obligatorio" })}
              className={errors.ciudad ? "error" : ""}
              disabled={!provinciaSeleccionada}
            >
              <option value="">--Seleccione Localidad--</option>
              {ciudades.map((c, index) => (
                <option key={c + index} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* ⚡ Cotizador fijo con botón manual */}
          <div className="shipping-quote-wrapper" style={{ marginTop: "25px", marginBottom: "25px" }}>
            <h3 style={{ margin: "0 0 10px 0", fontSize: "16px" }}>Métodos de envío disponibles</h3>
            <ShippingQuote
              weight={totalPesoGrams}
              height={20}
              width={20}
              length={30}
              carrito={carrito}
              destinationZipCode={codigoPostalSeleccionado}
              destinationState={provinciaSeleccionada}
              destinationCity={ciudadSeleccionada}
              onShippingSelected={handleShippingSelected}
            />
          </div>

          {/* Inputs condicionales basados en la selección del tipo de envío de Envia.com */}
          {tipoEnvio === "domicilio" && (
            <>
              <div className="form-group">
                <label>Calle</label>
                <input type="text" {...register("calle", { required: "Obligatorio" })} className={errors.calle ? "error" : ""} />
              </div>

              <div className="form-group">
                <label>Número</label>
                <input type="text" {...register("numero", { required: "Obligatorio" })} className={errors.numero ? "error" : ""} />
              </div>
            </>
          )}

          {tipoEnvio === "sucursal" && (
            <>
              <div className="form-group">
                <label>Correo Seleccionado</label>
                <input type="text" readOnly {...register("correo")} className="readonly-input" />
              </div>

              <div className="form-group">
                <label>Sucursal Destino</label>
                <input type="text" readOnly {...register("direccionSucursal")} className="readonly-input" />
                <input type="hidden" {...register("sucursal")} />
              </div>
            </>
          )}

          {/* Resumen monetario final */}
          {shippingCost > 0 && (
            <div style={{ margin: "15px 0", padding: "12px", background: "#f0f7ff", borderRadius: "6px", border: "1px solid #bce0ff" }}>
              <strong>Costo de envío aplicado:</strong> ${shippingCost.toLocaleString("es-AR")}
            </div>
          )}

          <button type="submit" className="checkout-submit" disabled={shippingCost === 0}>
            Continuar al pago (${(subtotalProductos + shippingCost).toLocaleString("es-AR")})
          </button>
        </form>
      </div>
    </div>
  );
};

export default CheckoutShipping;