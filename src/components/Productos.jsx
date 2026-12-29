import { useState } from "react";
import TablaProductos from "./TablaProductos";
import ModalDetalleProducto from "./ModalDetalleProducto";
import ModalFormularioProducto from "./ModalFormularioProducto";

function Productos() {
  const [idDetalle, setIdDetalle] = useState(null);
  const [mostrarDetalle, setMostrarDetalle] = useState(false);

  const [productoEditar, setProductoEditar] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [recargar, setRecargar] = useState(0);

  const refrescarTabla = () => setRecargar((prev) => prev + 1);

  const handleVerDetalle = (idProducto) => {
    setIdDetalle(idProducto);
    setMostrarDetalle(true);
  };

  const handleNuevo = () => {
    setProductoEditar(null);
    setMostrarFormulario(true);
  };

  const handleEditar = (producto) => {
    setProductoEditar(producto);
    setMostrarFormulario(true);
  };

  const handleBorrar = async (producto) => {
    const confirmar = window.confirm(
      `¿Seguro que querés desactivar "${producto.codigo} - ${producto.nombre}"?`
    );
    if (!confirmar) return;

    try {
      const res = await fetch(
        `http://localhost:8000/productos/${producto.id_producto}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        throw new Error("No se pudo desactivar el producto");
      }
      refrescarTabla();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <section className="mx-5 mt-3">
      <article className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex">
          <i className="bi bi-box-seam text-yellow fs-2 mt-1"></i>

          <div className="d-flex flex-column ms-4">
            <h1 className="text-light">Productos</h1>
            <p className="text-light">
              Gestioná el catálogo de productos, su stock y precios.
            </p>
          </div>
        </div>

        <button
          className="btn btn-producto bg-orange fw-bold"
          onClick={handleNuevo}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Nuevo producto
        </button>
      </article>

      <article>
        <TablaProductos
          onVerDetalle={handleVerDetalle}
          onEditar={handleEditar}
          onBorrar={handleBorrar}
          recargar={recargar}
        />
      </article>

      <ModalDetalleProducto
        show={mostrarDetalle}
        idProducto={idDetalle}
        onHide={() => {
          setMostrarDetalle(false);
          setIdDetalle(null);
        }}
      />

      <ModalFormularioProducto
        show={mostrarFormulario}
        productoEditar={productoEditar}
        onHide={() => setMostrarFormulario(false)}
        onGuardado={refrescarTabla}
      />
    </section>
  );
}

export default Productos;