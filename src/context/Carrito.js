import { toast } from 'react-toastify'
import { createContext, useContext, useState } from 'react';

const CarritoContext = createContext();

export const CarritoProvider = ({ children }) => {
  const [carrito, setCarrito] = useState([]);

  const agregarAlCarrito = (producto) => {
    setCarrito((prevCarrito) => {
      const productoExistente = prevCarrito.find(
        (item) => item._id === producto._id
      );

      if (productoExistente) {
      //  VALIDACIÓN DE STOCK MÁXIMO
      const nuevaCantidad = Number(productoExistente.cantidad) + (producto.cantidad || 1);
      
      if (nuevaCantidad > producto.stock) {
        toast.error(`¡Lo sentimos! No hay más stock disponible de este producto.`);
        return prevCarrito; // Retorna el carrito sin cambios
      }

      return prevCarrito.map((item) =>
        item._id === producto._id
          ? { ...item, cantidad: nuevaCantidad }
          : item
      );
    }
      // Si el producto no existía en el carrito, verificamos si hay stock inicial
      if (producto.stock <= 0) {
        toast.error("Este producto no tiene stock disponible.");
        return prevCarrito;
      }

      // Normalizar el producto antes de agregarlo
      const nuevoProducto = {
      ...producto,
      price: Number(producto.price) || 0,
      cantidad: producto.cantidad || 1, 
    };

      return [...prevCarrito, nuevoProducto];
    });
  };

  const quitarDelCarrito = (id) => {
    setCarrito((prevCarrito) =>
      prevCarrito.filter((item) => item._id !== id)
    );
  };

  const actualizarCantidad = (id, nuevaCantidad) => {
    const cantidadNumerica = Number(nuevaCantidad);

    if (cantidadNumerica <= 0) {
      quitarDelCarrito(id);
      return;
    }

    setCarrito((prevCarrito) =>
      prevCarrito.map((item) =>
        item._id === id
          ? { ...item, cantidad: cantidadNumerica }
          : item
      )
    );
  };

  const limpiarCarrito = () => {
    setCarrito([]);
  };

  return (
    <CarritoContext.Provider
      value={{
        carrito,
        setCarrito,
        agregarAlCarrito,
        quitarDelCarrito,
        actualizarCantidad,
        limpiarCarrito,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
};

export const useCarrito = () => useContext(CarritoContext);