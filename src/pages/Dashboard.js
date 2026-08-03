import { useState } from "react"
import { Navigate } from "react-router-dom"
import { useAuth } from "../pages/AuthContext"
import AddProduct from "./AddProduct"  // Nuevo componente
import EditProduct from "../pages/editProduct"
import ProductList from "./ProductList" // Nuevo componente
import AdminOrders from "./AdminOrders";
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("add");
  if (!user) {
  return null; // o un loader tipo "Cargando..."
}

if (user.role !== "admin") {
  return <Navigate to="/" replace />;
}
  return (
    <div className="dashboard-container">
      <h1>Panel de Administración</h1>
      
      {/* Pestañas de navegación */}
      <div className="dashboard-tabs">
        <button 
          className={activeTab === "add" ? "tab active" : "tab"}
          onClick={() => setActiveTab("add")}
        >
          Agregar Producto
        </button>
        <button 
          className={activeTab === "list" ? "tab active" : "tab"}
          onClick={() => setActiveTab("list")}
        >
          Lista de Productos
        </button>
           <button 
          className={activeTab === "orders" ? "tab active" : "tab"}
          onClick={() => setActiveTab("orders")}
        >
          Ventas
        </button>

      </div>
      {/* Contenido según la pestaña activa */}
      <div className="dashboard-content">
        {activeTab === "add" && <AddProduct />}
        {activeTab === "list" && <ProductList />}
        {activeTab === "orders" && <AdminOrders />}
      </div>
    </div>
  );
  
};

export default Dashboard