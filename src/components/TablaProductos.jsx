import { useEffect, useState } from "react";
import Table from "react-bootstrap/Table";
import Spinner from "react-bootstrap/Spinner";
import { Typeahead } from "react-bootstrap-typeahead";
import "react-bootstrap-typeahead/css/Typeahead.css";
import Selector from "./Selector";

function TablaProductos({ onVerDetalle, onEditar, onBorrar, recargar }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [seleccionado, setSeleccionado] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");

  const [paginaActual, setPaginaActual] = useState(1);
  const [productosPorPagina, setProductosPorPagina] = useState(10);

  useEffect(() => {
    const obtenerProductos = async () => {
      try {
        setCargando(true);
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
  }, [recargar]);

  // Extrae solo la categoría principal (antes de " / ") sin repetidos y ordenadas A-Z
  const categoriasUnicas = [
    ...new Set(
      productos
        .map((p) => (p.categoria ? p.categoria.split(" / ")[0] : null))
        .filter(Boolean)
    ),
  ].sort();

  // Aplica ambos filtros: Typeahead + Selector de categoría
  const productosFiltrados = productos.filter((producto) => {
    const coincideBuscador =
      seleccionado.length === 0 ||
      seleccionado.some((s) => s.id_producto === producto.id_producto);

    const categoriaProducto = producto.categoria
      ? producto.categoria.split(" / ")[0]
      : "";
    const coincideCategoria =
      categoriaSeleccionada === "" ||
      categoriaProducto === categoriaSeleccionada;

    return coincideBuscador && coincideCategoria;
  });

  const totalPaginas = Math.ceil(productosFiltrados.length / productosPorPagina);
  const indiceInicial = (paginaActual - 1) * productosPorPagina;
  const indiceFinal = indiceInicial + productosPorPagina;
  const productosActuales = productosFiltrados.slice(indiceInicial, indiceFinal);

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
      {/* Buscador Typeahead + Selector de categorías */}
      <div className="d-flex flex-wrap gap-3 mb-3 align-items-center justify-content-between">
        <div className="w-50" style={{ minWidth: "260px" }}>
          <Typeahead
            id="buscador-productos"
            labelKey={(producto) => `${producto.codigo} - ${producto.nombre}`}
            options={productos}
            selected={seleccionado}
            onChange={(selected) => {
              setSeleccionado(selected);
              setPaginaActual(1);
            }}
            placeholder="Buscar por código o nombre..."
            emptyLabel="No se encontraron productos"
            clearButton
            inputProps={{
              className: "bg-dark text-light border-secondary",
              style: { color: "#ffffff" },
            }}
          />
        </div>

        <Selector
          categorias={categoriasUnicas}
          categoriaSeleccionada={categoriaSeleccionada}
          onCambiarCategoria={(cat) => {
            setCategoriaSeleccionada(cat);
            setPaginaActual(1);
          }}
        />
      </div>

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
                No hay productos que coincidan con los filtros.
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
                      onClick={() => onVerDetalle?.(producto.id_producto)}
                    >
                      <i className="bi bi-eye"></i>
                    </button>

                    <button
                      className="btn btn-sm btn-warning me-2"
                      title="Editar"
                      onClick={() => onEditar?.(producto)}
                    >
                      <i className="bi bi-pencil-square"></i>
                    </button>

                    <button
                      className="btn btn-sm btn-danger"
                      title="Borrar"
                      onClick={() => onBorrar?.(producto)}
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
            Mostrando {productosFiltrados.length === 0 ? 0 : indiceInicial + 1} a{" "}
            {Math.min(indiceFinal, productosFiltrados.length)} de{" "}
            {productosFiltrados.length} productos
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