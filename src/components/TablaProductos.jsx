import { useState } from "react";
import Table from "react-bootstrap/Table";

const productos = [
  {
    id: 1,
    nombre: "Vino Toro 1L",
    categoria: "Vinos / Tintos",
    precio: 1500,
    stock: 20,
    ubicacion: "15 / 6",
    vencimiento: "15/03/2027",
  },
  {
    id: 2,
    nombre: "Cerveza Quilmes 1L",
    categoria: "Cervezas / Latas",
    precio: 2000,
    stock: 20,
    ubicacion: "12 / 9",
    vencimiento: "15/03/2027",
  },
  {
    id: 3,
    nombre: "Coca Cola 2L",
    categoria: "Sin alcohol / Gaseosas",
    precio: 3700,
    stock: 12,
    ubicacion: "8 / 4",
    vencimiento: "15/03/2027",
  },
  {
    id: 4,
    nombre: "Agua mineral 2L",
    categoria: "Sin alcohol / Aguas",
    precio: 1400,
    stock: 40,
    ubicacion: "10 / 15",
    vencimiento: "15/03/2027",
  },
  {
    id: 5,
    nombre: "Fernet Branca 750ml",
    categoria: "Bebidas / Aperitivos",
    precio: 12500,
    stock: 8,
    ubicacion: "5 / 3",
    vencimiento: "20/08/2027",
  },
  {
    id: 6,
    nombre: "Sprite 2L",
    categoria: "Sin alcohol / Gaseosas",
    precio: 3500,
    stock: 18,
    ubicacion: "10 / 8",
    vencimiento: "10/09/2027",
  },
  {
    id: 7,
    nombre: "Vino Norton 750ml",
    categoria: "Vinos / Tintos",
    precio: 4200,
    stock: 14,
    ubicacion: "9 / 5",
    vencimiento: "12/11/2027",
  },
  {
    id: 8,
    nombre: "Cerveza Brahma 1L",
    categoria: "Cervezas / Latas",
    precio: 1900,
    stock: 25,
    ubicacion: "16 / 9",
    vencimiento: "18/12/2027",
  },
];

function TablaProductos() {
  const [paginaActual, setPaginaActual] = useState(1);
  const [productosPorPagina, setProductosPorPagina] = useState(4);

  const totalPaginas = Math.ceil(productos.length / productosPorPagina);

  const indiceInicial = (paginaActual - 1) * productosPorPagina;
  const indiceFinal = indiceInicial + productosPorPagina;

  const productosActuales = productos.slice(indiceInicial, indiceFinal);

  return (
    <div>
      <Table
        responsive
        striped
        hover
        className="w-100 tabla-productos text-center"
      >
        <thead>
          <tr>
            <th>#</th>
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
          {productosActuales.map((producto) => (
            <tr key={producto.id}>
              <td>{producto.id}</td>
              <td>{producto.nombre}</td>
              <td>{producto.categoria}</td>
              <td>${producto.precio.toLocaleString("es-AR")}</td>
              <td>{producto.stock}</td>
              <td>{producto.ubicacion}</td>
              <td>{producto.vencimiento}</td>
              <td>
                <div className="d-flex justify-content-center">
                  <button className="btn btn-sm btn-info me-2" title="Ver">
                    <i className="bi bi-eye"></i>
                  </button>

                  <button
                    className="btn btn-sm btn-warning me-2"
                    title="Editar"
                  >
                    <i className="bi bi-pencil-square"></i>
                  </button>

                  <button className="btn btn-sm btn-danger" title="Borrar">
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          ))}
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
            <option value={4}>4</option>
            <option value={8}>8</option>
          </select>

          <span className="text-light ms-2">por página</span>
        </article>
      </section>
    </div>
  );
}

export default TablaProductos;
