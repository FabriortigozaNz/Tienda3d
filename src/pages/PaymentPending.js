import { useLocation, Link } from "react-router-dom";
import "./paymentStatus.css";

const PaymentPending = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  const externalReference = params.get("external_reference");

  return (
    <div className="payment-status pending">
      <h2>⏳ Pago pendiente</h2>
      <p>
        Tu pago está en proceso. Te notificaremos cuando se confirme.
      </p>

      <p><strong>Referencia:</strong> {externalReference}</p>

      <Link to="/" className="btn">Volver al inicio</Link>
    </div>
  );
};

export default PaymentPending;