import { Link } from "react-router-dom";
import "./paymentStatus.css";

const PaymentFailure = () => {
  return (
    <div className="payment-status failure">
      <h2>❌ Pago rechazado</h2>
      <p>Hubo un problema al procesar el pago. Por favor, intenta nuevamente.</p>

      <Link to="/checkout" className="btn">
        Intentar nuevamente
      </Link>
    </div>
  );
};

export default PaymentFailure;