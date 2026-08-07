import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../pages/AuthContext";
import { API_URL } from "../config";
import "./addproduct.css"; 

const AddProduct = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [category, setCategory] = useState("Sin categoria");
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState("");
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState("");
  const [weight, setWeight] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [length, setLength] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Validaciones preventivas del Frontend
    const validationErrors = [];
    if (!name) validationErrors.push("El nuevo producto debe incluir un nombre.");
    if (price === 0) validationErrors.push("¿Estás seguro que no quieres agregar el precio?");
    if (category === "Sin categoria") validationErrors.push("¿Estás seguro que no quieres agregar la categoría?");
    if (!image) validationErrors.push("Debe subir una imagen del producto.");
    // 🔧 Sin esto, el peso/dimensiones podían quedar vacíos y guardarse como 0
    // sin ningún aviso, arruinando la cotización de envío de ese producto.
    if (!weight || Number(weight) <= 0) validationErrors.push("El producto necesita un peso mayor a 0 para poder cotizar el envío.");
    if (!width || Number(width) <= 0) validationErrors.push("El producto necesita un ancho mayor a 0.");
    if (!height || Number(height) <= 0) validationErrors.push("El producto necesita un alto mayor a 0.");
    if (!length || Number(length) <= 0) validationErrors.push("El producto necesita un largo mayor a 0.");

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors([]);
    setMessage(""); // Limpiamos mensajes de éxito anteriores

    const formData = new FormData();
    formData.append("name", name);
    formData.append("price", price.toString());
    formData.append("category", category);
    formData.append("imagen", image);
    formData.append("stock", stock.toString());
    formData.append("description", description);
    formData.append("weight", weight.toString());
    formData.append("width", width.toString());
    formData.append("height", height.toString());
    formData.append("length", length.toString());

    try {
      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Producto agregado con éxito 🎉");
        setName("");
        setPrice(0);
        setCategory("Sin categoria");
        setImage(null);
        setDescription("");
        setStock("");
        // 🔧 Antes no se reseteaban: el siguiente producto que cargaras
        // heredaba el peso/dimensiones del anterior sin que te dieras cuenta.
        setWeight("");
        setWidth("");
        setHeight("");
        setLength("");
      } else {
        // 🛡️ CAPTURA DE ERRORES DE ZOD:
        // Si el backend devuelve el array de errores por campo, los mostramos todos
        if (data.errors && Array.isArray(data.errors)) {
          const mensajesDeZod = data.errors.map((err) => err.mensaje);
          setErrors(mensajesDeZod);
        } else {
          // Si es un error general (ej: error 500)
          setErrors([data.message || "Error al crear producto."]);
        }
      }navigate("/Dashboard");
    } catch (error) {
      setErrors(["No se pudo conectar con el servidor. Intente más tarde."]);
    }
  };

  return (
    <div className="add-product-container">
      <h2 className="form-title">Agregar Nuevo Producto</h2>
      
      <form onSubmit={handleSubmit} className="product-form" encType="multipart/form-data">
        
        <div className="form-group">
          <label htmlFor="name">Nombre:</label>
          <input 
            type="text" 
            id="name"
            name="name" 
            className="form-input"
            onChange={(e) => setName(e.target.value)} 
            value={name} 
            placeholder="Nombre del producto"
          />
        </div>

        <div className="form-group">
          <label htmlFor="price">Precio:</label>
          <input 
            type="number" 
            id="price"
            name="price" 
            className="form-input"
            onChange={(e) => setPrice(Number(e.target.value))} 
            value={price} 
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Categoría:</label>
          <select 
            id="category"
            className="form-select"
            onChange={(e) => setCategory(e.target.value)} 
            value={category} 
            name="category"
          >
            <option value="Sin categoria">Sin categoria</option>
            <option value="Decoracion">Decoracion</option>
            <option value="Vasos">Vasos</option>
            <option value="Llaveros">Llaveros</option>
            <option value="Repuestos">Repuestos</option>
            <option value="Hogar">Hogar</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="description">Descripción:</label>
          <textarea 
            id="description"
            name="description" 
            className="form-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            placeholder="Detalles del producto..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="stock">Stock:</label>
          <input 
            type="number" 
            id="stock"
            name="stock" 
            className="form-input"
            value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
            min="0"
          />
        </div>
        <div className="form-group">
  <label>Peso (kg)</label>
  <input
    type="number"
    step="0.01"
    value={weight}
    onChange={(e) => setWeight(e.target.value)}
  />
</div>

<div className="form-group">
  <label>Ancho (cm)</label>
  <input
    type="number"
    value={width}
    onChange={(e) => setWidth(e.target.value)}
  />
</div>

<div className="form-group">
  <label>Alto (cm)</label>
  <input
    type="number"
    value={height}
    onChange={(e) => setHeight(e.target.value)}
  />
</div>

<div className="form-group">
  <label>Largo (cm)</label>
  <input
    type="number"
    value={length}
    onChange={(e) => setLength(e.target.value)}
  />
</div>

        <div className="form-group">
          <label htmlFor="image">Imagen del producto:</label>
          <input 
            type="file" 
            id="image"
            name="image" 
            className="form-file"
            accept="image/*" 
            onChange={(e) => setImage(e.target.files[0])} 
          />
        </div>

        <button type="submit" className="btn-submit">
          Agregar Producto
        </button>

        {message && <p className="msg-success">{message}</p>}
        
        <div className="error-list">
          {errors.map((error, i) => (
            <p key={i} className="msg-error">⚠️ {error}</p>
          ))}
        </div>
      </form>
    </div>
  );
};

export default AddProduct;