import { useState } from "react"
import { useAuth } from "../pages/AuthContext"
import { API_URL } from "../config"


const EditProduct = ({ product, onSuccess }) => { // Recibir producto como prop
  const { token } = useAuth()

  // Inicializar los datos con el estado actual del producto
  const [name, setName] = useState(product.name)
  const [price, setPrice] = useState(product.price)
  const [category, setCategory] = useState(product.category)
  const [stock, setStock] = useState(product.stock)
  const [description, setDescription] = useState(product.description || "")
  const [newImage, setNewImage] = useState(null)
  const [message, setMessage] = useState("")
  const [errors, setErrors] = useState([])
  // 🔧 El peso/dimensiones viven en product.shipping.*, no en el nivel plano
  const [weight, setWeight] = useState(product.shipping?.weight ?? 0);
  const [width, setWidth] = useState(product.shipping?.width ?? 0);
  const [height, setHeight] = useState(product.shipping?.height ?? 0);
  const [productLength, setProductLength] = useState(product.shipping?.length ?? 0);

  const handleUpdate = async (e) => {
    e.preventDefault()
    setErrors([])
    setMessage("")

    const formData = new FormData()
    formData.append("name", name)
    formData.append("price", price.toString())
    formData.append("stock", stock.toString())
    formData.append("category", category)
    formData.append("description", description)
    formData.append("weight", weight);
    formData.append("width", width);
    formData.append("height", height);
    formData.append("length", productLength);
    if (newImage) formData.append("imagen", newImage)

    try {
      const response = await fetch(`${API_URL}/products/${product._id}`,  {
        method: "PATCH",
        headers: {
          authorization: `Bearer ${token}`,
        },
        body: formData
      })

      const data = await response.json()

      if (response.ok) {
        setMessage("Producto actualizado con éxito 🎉")

        // 🔧 Antes faltaban weight/width/height/length acá: se guardaban bien
        // en el backend pero la UI seguía mostrando los valores viejos hasta
        // recargar la página.
        const updatedProduct = {
          ...product,
          name,
          price,
          category,
          stock,
          description,
          shipping: { weight, width, height, length: productLength },
          image: data.data?.image || product.image
        };

        setTimeout(() => onSuccess(updatedProduct), 1500)
      } else {
        if (data.errors && Array.isArray(data.errors)) {
          const mensajesDeZod = data.errors.map((err) => err.mensaje)
          setErrors(mensajesDeZod)
        } else {
          setErrors([data.message || "Error al actualizar el producto"])
        }
      }
    } catch (err) {
      setErrors(["No se pudo conectar con el servidor. Intente más tarde."])
    }
  }

  return (
    <div className="edit-product-container">
      <h2>Editar Producto</h2>

      {product.image?.url && (
        <div style={{ marginBottom: '20px' }}>
          <h4>Imagen actual:</h4>
          <img 
            src={product.image.url} 
            alt="Imagen actual" 
            width="150" 
            style={{ objectFit: 'cover', height: '120px', borderRadius: '8px' }} 
          />
        </div>
      )}

      <form onSubmit={handleUpdate} encType="multipart/form-data">
        <label>Nombre:</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} />

        <label>Precio:</label>
        <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} />

        <label>Categoría:</label>
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="Llaveros">Llaveros</option>
          <option value="Vasos">Vasos</option>
          <option value="Decoracion">Decoracion</option>
          <option value="Hogar">Hogar</option>
          <option value="Repuestos">Repuestos</option>
        </select>

        <label>Stock:</label>
        <input type="number" value={stock} onChange={e => setStock(Number(e.target.value))} min="0" />

        <label>Descripción:</label>
        <textarea 
          value={description} 
          onChange={e => setDescription(e.target.value)} 
          rows="3"
          placeholder="Detalles del producto..."
        />
        <label>Peso (kg):</label>
<input
  type="number"
  step="0.01"
  value={weight}
  onChange={(e) => setWeight(Number(e.target.value))}
/>

<label>Ancho (cm):</label>
<input
  type="number"
  value={width}
  onChange={(e) => setWidth(Number(e.target.value))}
/>

<label>Alto (cm):</label>
<input
  type="number"
  value={height}
  onChange={(e) => setHeight(Number(e.target.value))}
/>

<label>Largo (cm):</label>
<input
  type="number"
  value={productLength}
  onChange={(e) => setProductLength(Number(e.target.value))}
/>

        <label>Imagen nueva (opcional):</label>
        <input type="file" accept="image/*" onChange={e => setNewImage(e.target.files[0])} />

        <button type="submit" style={{ marginTop: '15px' }}>Actualizar Producto</button>
      </form>

      {message && <p style={{ color: "green", fontWeight: "bold" }}>{message}</p>}
      
      <div className="error-list" style={{ marginTop: '10px' }}>
        {errors.map((err, i) => (
          <p key={i} style={{ color: "red", margin: "5px 0" }}>⚠️ {err}</p>
        ))}
      </div>
    </div>
  )
}

export default EditProduct