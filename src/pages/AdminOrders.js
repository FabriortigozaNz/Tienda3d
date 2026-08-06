import { useEffect, useState } from "react";
import { useAuth } from "../pages/AuthContext";
import { API_URL } from "../config";
import "./adminOrders.css";

const AdminOrders = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); 
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);

  useEffect(() => {
    // 🔧 Antes leía el token de localStorage directo, distinto al resto de
    // la app (que usa useAuth()). Si la key no coincidía, esto nunca cargaba.
    if (!token) return;

    const fetchOrders = async () => {
      try {
        const response = await fetch(`${API_URL}/orders`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}` 
          }
        });

        const resData = await response.json();
        
        if (response.ok && resData.success && Array.isArray(resData.data)) {
          setOrders(resData.data); 
        } else {
          setError(resData.message || "No se pudieron cargar las ventas.");
        }

      } catch (error) {
        console.error("Error de red o conexión al traer las ventas:", error);
        setError("Error de conexión con el servidor.");
      } finally {
        setLoading(false); 
      }
    };

    fetchOrders();
  }, [token]);

  const cerrarModal = () => setOrdenSeleccionada(null);

  // 🧮 Lógica de métricas en tiempo real
  // 🔧 Antes sumaba TODAS las órdenes (incluidas pending/rejected) como
  // "Total Facturado" — ahora solo cuenta lo que realmente se cobró.
  const totalFacturado = orders
    .filter((o) => o.paymentStatus === "approved")
    .reduce((acc, curr) => acc + Number(curr.totalAmount || 0), 0);
  const pedidosPendientes = orders.filter(o => o.paymentStatus === "pending").length;

  if (loading) return <div className="loading-spinner">Cargando ventas...</div>;
  if (error) return <div className="error-state-panel">❌ {error}</div>;

  return (
    <div className="admin-orders-container">
      <div className="header-flex">
        <h2>Registro de Ventas</h2>
        <span className="order-count">{orders.length} órdenes totales</span>
      </div>

      {/* 📊 Bloque de Tarjetas de Métricas */}
      <div className="dashboard-metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">📦</div>
          <div className="metric-info">
            <span className="metric-title">Órdenes Recibidas</span>
            <strong className="metric-value">{orders.length}</strong>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">💰</div>
          <div className="metric-info">
            <span className="metric-title">Total Facturado</span>
            <strong className="metric-value">${totalFacturado.toLocaleString("es-AR")}</strong>
          </div>
        </div>

        <div className="metric-card highlight-pending">
          <div className="metric-icon">⏳</div>
          <div className="metric-info">
            <span className="metric-title">Pedidos Pendientes</span>
            <strong className="metric-value">{pedidosPendientes}</strong>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <p>No hay ventas registradas aún.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Dirección</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <div className="client-info">
                      <strong className="client-name">
                        {order.shipping?.nombre} {order.shipping?.apellido}
                      </strong> 
                      <span className="client-meta">{order.email}</span>
                      <span className="client-meta">📞 {order.shipping?.telefono}</span>
                    </div>
                  </td>
                  <td>
                    {order.shipping?.tipoEnvio === "domicilio" ? (
                      <div className="address-info">
                        🏠 {order.shipping?.calle} {order.shipping?.numero}
                        <span className="text-muted">
                          {order.shipping?.ciudad}, {order.shipping?.provincia}
                        </span>
                      </div>
                    ) : (
                      <div className="address-info">
                        🏪 Retiro en sucursal
                        <span className="text-muted">
                          {order.shipping?.correo} - {order.shipping?.sucursal}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="price-cell">
                    ${order.totalAmount.toLocaleString("es-AR")}
                  </td>
                  <td>
                    <span className={`status-badge status-${order.paymentStatus}`}>
                      {order.paymentStatus === "approved" ? "Aprobado" 
                        : order.paymentStatus === "pending" ? "Pendiente" 
                        : order.paymentStatus === "rejected" ? "Rechazado" 
                        : order.paymentStatus}
                    </span>
                  </td>
                  <td className="date-cell">
                    {new Date(order.createdAt).toLocaleDateString("es-AR", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td>
                    <button className="btn-detalle" onClick={() => setOrdenSeleccionada(order)}>
                      Ver Detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- MODAL ESTILO TICKET MONOCROMÁTICO --- */}
      {ordenSeleccionada && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content ticket-ui" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Detalle de la Orden</h3>
              <button className="close-button" onClick={cerrarModal}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="ticket-meta">
                <p><strong>Ref:</strong> {ordenSeleccionada.externalReference || 'N/A'}</p>
                <p><strong>DNI:</strong> {ordenSeleccionada.shipping?.dni || "N/A"}</p>
              </div>
              
              <div className="ticket-divider"></div>
              
              <h4 className="ticket-label">Productos:</h4>
              <ul className="lista-productos-detalle">
                {ordenSeleccionada.items.map((item, idx) => (
                  <li key={idx} className="item-detalle">
                    <span className="item-txt">{item.quantity} x {item.name}</span>
                    <span className="item-subtotal">${(item.price * item.quantity).toLocaleString("es-AR")}</span>
                  </li>
                ))}
              </ul>

              <div className="ticket-divider-bold"></div>

              {ordenSeleccionada.shipping?.shippingPrice > 0 && (
                <div className="modal-total-footer">
                  <span>Costo de envío:</span>
                  <span>${Number(ordenSeleccionada.shipping.shippingPrice).toLocaleString("es-AR")}</span>
                </div>
              )}

              <div className="modal-total-footer">
                <span>Total de la Compra:</span>
                <strong className="total-price">${ordenSeleccionada.totalAmount.toLocaleString("es-AR")}</strong>
              </div>

            {/* Información de la orden */}
<div
  style={{
    marginTop: "20px",
    padding: "15px 0 5px 0",
    borderTop: "2px dashed #ccc",
  }}
>
  <h4
    style={{
      margin: 0,
      fontSize: "14px",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    }}
  >
    Estado del pedido
  </h4>

  <p style={{ marginTop: "10px" }}>
    <strong>Estado del pago:</strong>{" "}
    {ordenSeleccionada.paymentStatus === "approved"
      ? "Aprobado"
      : ordenSeleccionada.paymentStatus === "pending"
      ? "Pendiente"
      : ordenSeleccionada.paymentStatus === "rejected"
      ? "Rechazado"
      : ordenSeleccionada.paymentStatus}
  </p>
</div>
            </div>

            <div className="modal-footer-actions">
               <button className="btn-secondary" onClick={cerrarModal}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;