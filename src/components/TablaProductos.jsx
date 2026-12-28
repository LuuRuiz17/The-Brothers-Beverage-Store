import { useEffect, useState } from "react";
import Table from "react-bootstrap/Table";
import Spinner from "react-bootstrap/Spinner";

function TablaProductos({ onVerDetalle, onEditar, onBorrar }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const [paginaActual, setPaginaActual] = useState(1);
  const [productosPorPagina, setProductosPorPagina] = useState(10);

  useEffect(() => {
    const obtenerProductos = async () => {
      try {
        setCargando(true);
        // Ajustá la URL según el puerto donde corra tu FastAPI
        const respuesta = await fetch("http://localhost:8000/productos");
        if (!respuesta.ok) {
          throw new Error("No se pudieron cargar los productos");
        }
        const data = await respuesta.json();
        setProductos(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    obtenerProductos();
  }, []);

  const totalPaginas = Math.ceil(productos.length / productosPorPagina);
  const indiceInicial = (paginaActual - 1) * productosPorPagina;
  const indiceFinal = indiceInicial + productosPorPagina;
  const productosActuales = productos.slice(indiceInicial, indiceFinal);

  if (cargando) {
    return (
      <div className="text-center text-light my-5">
        <Spinner animation="border" variant="warning" />
        <p className="mt-2">Cargando catálogo...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger my-3" role="alert">
        Error al conectar con el servidor: {error}
      </div>
    );
  }

  return (
    <div>
      <Table
        responsive
        striped
        hover
        className="w-100 tabla-productos text-center align-middle"
      >
        <thead>
          <tr>
            <th>Código</th>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Local / Depósito</th>
            <th>Vencimiento</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {productosActuales.length === 0 ? (
            <tr>
              <td colSpan="8" className="py-4 text-muted">
                No hay productos cargados para mostrar.
              </td>
            </tr>
          ) : (
            productosActuales.map((producto) => (
              <tr key={producto.id_producto}>
                <td>{producto.codigo}</td>
                <td>{producto.nombre}</td>
                <td>{producto.categoria || "Sin categoría"}</td>
                <td>
                  {producto.precio_venta !== null
                    ? `$${Number(producto.precio_venta).toLocaleString("es-AR")}`
                    : "Sin precio"}
                </td>
                <td>{producto.stock_total ?? 0}</td>
                <td>
                  {producto.stock_local ?? 0} / {producto.stock_deposito ?? 0}
                </td>
                <td>{producto.proximo_vencimiento ?? "-"}</td>
                <td>
                  <div className="d-flex justify-content-center">
                    <button
                      className="btn btn-sm btn-info me-2"
                      title="Ver detalle"
                      onClick={() => onVerDetalle(producto.id_producto)}
                    >
                      <i className="bi bi-eye"></i>
                    </button>

                    <button
                      className="btn btn-sm btn-warning me-2"
                      title="Editar"
                      onClick={() => onEditar(producto)}
                    >
                      <i className="bi bi-pencil-square"></i>
                    </button>

                    <button
                      className="btn btn-sm btn-danger"
                      title="Borrar"
                      onClick={() => onBorrar(producto)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </Table>

      <section className="paginacion-productos d-flex justify-content-between align-items-center mb-4">
        <article className="d-flex align-items-center gap-3 text-light">
          <span>
            Mostrando {productos.length === 0 ? 0 : indiceInicial + 1} a{" "}
            {Math.min(indiceFinal, productos.length)} de {productos.length}{" "}
            productos
          </span>

          <div className="d-flex gap-2">
            <button
              className="btn btn-outline-secondary btn-sm bg-secondary text-light"
              onClick={() => setPaginaActual(paginaActual - 1)}
              disabled={paginaActual === 1}
              title="Página anterior"
            >
              <i className="bi bi-chevron-left"></i>
            </button>

            <button
              className="btn btn-outline-secondary btn-sm bg-secondary text-light"
              onClick={() => setPaginaActual(paginaActual + 1)}
              disabled={paginaActual === totalPaginas || totalPaginas === 0}
              title="Página siguiente"
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </article>

        <article className="d-flex align-items-center gap-2">
          <span className="text-light me-2">Mostrar</span>

          <select
            className="form-select form-select-sm bg-secondary text-light text-center"
            style={{ width: "75px" }}
            value={productosPorPagina}
            onChange={(e) => {
              setProductosPorPagina(Number(e.target.value));
              setPaginaActual(1);
            }}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>

          <span className="text-light ms-2">por página</span>
        </article>
      </section>
    </div>
  );
}

export default TablaProductos;