import React from "react";
import { useNavigate } from "react-router-dom";

import { motion, AnimatePresence } from "framer-motion";

import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

import { useCarrito } from "../../context/Carrito";
import { useAuth } from "../../pages/AuthContext";

import "./CarritoSlide.css";

function CarritoSlide({ abierto, cerrar }) {
  const navigate = useNavigate();

  const {
    carrito,
    quitarDelCarrito,
    actualizarCantidad,
  } = useCarrito();

  const { isAuthenticated } = useAuth();

  const total = carrito.reduce(
    (acc, item) =>
      acc + item.price * item.cantidad,
    0
  );

  const handleFinalizarCompra = () => {
    navigate(
      isAuthenticated
        ? "/checkout"
        : "/checkout/email"
    );

    cerrar();
  };

  const aumentar = (item) => {
    actualizarCantidad(
      item._id,
      item.cantidad + 1
    );
  };

  const disminuir = (item) => {
    actualizarCantidad(
      item._id,
      item.cantidad - 1
    );
  };

  return (
    <AnimatePresence>
      {abierto && (
        <>

          {/* Overlay */}
          <motion.div
            className="carrito-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={cerrar}
          />

          {/* Panel */}
          <motion.div
            className="carrito-slide"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              type: "spring",
              damping: 25,
              stiffness: 200,
            }}
          >
            <div className="carrito-container">

              {/* Header */}
              <div className="carrito-header">

                <div className="header-top">
                  <h2>
                    Tu selección
                  </h2>

                  <button
                    className="btn-cerrar"
                    onClick={cerrar}
                  >
                    <X size={24} />
                  </button>

                </div>

                <p className="items-count">
                  {carrito.length}
                  {" "}
                  productos seleccionados
                </p>

              </div>

              {/* Body */}
              <div className="carrito-body">

                {carrito.length === 0 ? (

                  <div className="carrito-vacio">

                    <ShoppingBag
                      size={48}
                      strokeWidth={1}
                    />

                    <p>
                      Tu carrito está vacío
                    </p>

                    <button
                      className="btn-volver"
                      onClick={cerrar}
                    >
                      Explorar productos
                    </button>

                  </div>

                ) : (

                  <ul className="carrito-lista">

                    {carrito.map(
                      (item, index) => (
                        <motion.li
                          key={item._id}
                          className="carrito-item"
                          initial={{
                            opacity: 0,
                            y: 20,
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                          }}
                          transition={{
                            delay:
                              index *
                              0.05,
                          }}
                        >

                          <div className="item-img-container">

                            <img
                              src={
                                item.image
                                  ?.url
                              }
                              alt={
                                item.name
                              }
                            />

                          </div>

                          <div className="item-detalles">

                            <h4>
                              {item.name}
                            </h4>

                            <p className="item-precio">
                              $
                              {item.price.toLocaleString()}
                            </p>

                            <div className="item-acciones">

                              <div className="selector-cantidad">

                                <button
                                  onClick={() =>
                                    disminuir(
                                      item
                                    )
                                  }
                                >
                                  <Minus
                                    size={
                                      14
                                    }
                                  />
                                </button>

                                <span>
                                  {
                                    item.cantidad
                                  }
                                </span>

                                <button
                                  onClick={() =>
                                    aumentar(
                                      item
                                    )
                                  }
                                  disabled={
                                    item.cantidad >=
                                    item.stock
                                  }
                                >
                                  <Plus
                                    size={
                                      14
                                    }
                                  />
                                </button>

                              </div>

                              <button
                                className="btn-eliminar"
                                onClick={() =>
                                  quitarDelCarrito(
                                    item._id
                                  )
                                }
                              >
                                <Trash2
                                  size={
                                    16
                                  }
                                />
                              </button>

                            </div>

                          </div>

                        </motion.li>
                      )
                    )}

                  </ul>

                )}

              </div>

              {/* Footer */}
              {carrito.length >
                0 && (
                <div className="carrito-footer">

                  <div className="total-container">

                    <span className="total-label">
                      Subtotal
                    </span>

                    <span className="total-monto">
                      $
                      {total.toLocaleString()}
                    </span>

                  </div>

                  <button
                    className="btn-finalizar"
                    onClick={
                      handleFinalizarCompra
                    }
                  >
                    Finalizar compra
                    <ArrowRight
                      size={18}
                    />
                  </button>

                  <button
                    className="btn-seguir"
                    onClick={cerrar}
                  >
                    Seguir comprando
                  </button>

                </div>
              )}

            </div>
          </motion.div>

        </>
      )}
    </AnimatePresence>
  );
}

export default CarritoSlide;