import TablaProductos from "./TablaProductos";

function Productos() {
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

        <button className="btn btn-producto bg-orange fw-bold">
          <i className="bi bi-plus-lg me-2"></i>
          Nuevo producto
        </button>
      </article>

      <article>
        <TablaProductos />
      </article>
    </section>
  );
}

export default Productos;