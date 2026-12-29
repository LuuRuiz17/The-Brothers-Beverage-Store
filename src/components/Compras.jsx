import { useEffect, useState } from "react";
import Table from "react-bootstrap/Table";
import Badge from "react-bootstrap/Badge";
import Form from "react-bootstrap/Form";
import Spinner from "react-bootstrap/Spinner";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import ModalNuevaCompra from "./ModalNuevaCompra";

function Compras() {
  const [compras, setCompras] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);

  // Estado para ver el detalle de una compra
  const [detalleCompra, setDetalleCompra] = useState(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);

  const cargarCompras = async () => {
    try {
      setCargando(true);
      setError(null);
      const res = await fetch("http://localhost:8000/compras");
      if (!res.ok) throw new Error("No se pudieron cargar las compras.");
      const data = await res.json();
      setCompras(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const abrirDetalle = async (idCompra) => {
    try {
      setCargandoDetalle(true);
      setDetalleCompra({ id_compra: idCompra, items: [] });
      const res = await fetch(`http://localhost:8000/compras/${idCompra}`);
      if (!res.ok) throw new Error("No se pudo cargar el detalle de la compra.");
      const data = await res.json();
      setDetalleCompra(data);
    } catch (err) {
      setError(err.message);
      setDetalleCompra(null);
    } finally {
      setCargandoDetalle(false);
    }
  };

  useEffect(() => {
    cargarCompras();
  }, []);

  const comprasFiltradas = compras.filter(
    (c) =>
      (c.proveedor || "").toLowerCase().includes(busqueda.toLowerCase()) ||
      String(c.id_compra).includes(busqueda)
  );

  return (
    <section className="mx-5 mt-3">
      {/* Encabezado igual a Productos */}
      <article className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex">
          <i className="bi bi-truck text-yellow fs-2 mt-1"></i>
          <div className="d-flex flex-column ms-4">
            <h1 className="text-light">Compras</h1>
            <p className="text-light mb-0">
              Registrá ingresos de mercadería, costos y fechas de vencimiento por partida.
            </p>
          </div>
        </div>

        <button
          className="btn btn-producto bg-orange fw-bold"
          onClick={() => setMostrarModal(true)}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Nueva compra
        </button>
      </article>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Filtro rápido */}
      <div className="row g-2 mb-3" data-bs-theme="dark">
        <div className="col-md-5">
          <Form.Control
            placeholder="Buscar por proveedor o N° de compra..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="bg-dark text-light border-secondary"
          />
        </div>
      </div>

      {/* Tabla de historial de compras */}
      {cargando ? (
        <div className="text-center my-5">
          <Spinner animation="border" variant="warning" />
        </div>
      ) : (
        <Table responsive striped bordered hover variant="dark" className="align-middle text-center">
          <thead>
            <tr>
              <th>#</th>
              <th>Fecha</th>
              <th>Proveedor</th>
              <th>Estado</th>
              <th>Total</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {comprasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-secondary py-4">
                  No hay compras registradas todavía.
                </td>
              </tr>
            ) : (
              comprasFiltradas.map((c) => (
                <tr key={c.id_compra}>
                  <td>{c.id_compra}</td>
                  <td>{c.fecha_compra}</td>
                  <td className="fw-semibold">{c.proveedor}</td>
                  <td>
                    <Badge bg="success">{c.estado_compra}</Badge>
                  </td>
                  <td className="fw-semibold text-warning">
                    ${Number(c.total).toLocaleString("es-AR")}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-info text-dark"
                      title="Ver detalle de la compra"
                      onClick={() => abrirDetalle(c.id_compra)}
                    >
                      <i className="bi bi-eye"></i>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}

      {/* Modal para nueva compra */}
      <ModalNuevaCompra
        show={mostrarModal}
        onHide={() => setMostrarModal(false)}
        onGuardado={cargarCompras}
      />

      {/* Modal de detalle de compra */}
      <Modal
        show={Boolean(detalleCompra)}
        onHide={() => setDetalleCompra(null)}
        centered
        size="lg"
        data-bs-theme="dark"
        contentClassName="bg-dark text-light border-secondary"
      >
        <Modal.Header closeButton closeVariant="white" className="border-secondary">
          <Modal.Title>Detalle de compra #{detalleCompra?.id_compra}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {cargandoDetalle ? (
            <div className="text-center my-4">
              <Spinner animation="border" variant="warning" />
            </div>
          ) : (
            detalleCompra && (
              <>
                <div className="row mb-3">
                  <div className="col-md-4">
                    <div className="small text-secondary">Proveedor</div>
                    <div className="fw-semibold">{detalleCompra.proveedor}</div>
                  </div>
                  <div className="col-md-4">
                    <div className="small text-secondary">Fecha</div>
                    <div className="fw-semibold">{detalleCompra.fecha_compra}</div>
                  </div>
                  <div className="col-md-4">
                    <div className="small text-secondary">Estado</div>
                    <Badge bg="success">{detalleCompra.estado_compra}</Badge>
                  </div>
                </div>

                <Table responsive bordered variant="dark" className="align-middle text-center mb-0">
                  <thead>
                    <tr className="small text-secondary">
                      <th className="text-start">Producto</th>
                      <th>Cantidad</th>
                      <th>Costo unit.</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detalleCompra.items?.map((it) => (
                      <tr key={it.id_detalle_compra}>
                        <td className="text-start">
                          <strong>{it.codigo}</strong> — {it.nombre}
                        </td>
                        <td>
                          {Number(it.cantidad)}{" "}
                          {it.unidad_medida === "gramo" ? "g" : "u"}
                        </td>
                        <td>${Number(it.costo_unitario).toLocaleString("es-AR")}</td>
                        <td className="fw-semibold text-warning">
                          ${Number(it.subtotal).toLocaleString("es-AR")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                <div className="d-flex justify-content-end mt-3">
                  <h5 className="mb-0">
                    Total:{" "}
                    <span className="text-warning fw-bold">
                      ${Number(detalleCompra.total || 0).toLocaleString("es-AR")}
                    </span>
                  </h5>
                </div>
              </>
            )
          )}
        </Modal.Body>
        <Modal.Footer className="border-secondary">
          <Button variant="secondary" onClick={() => setDetalleCompra(null)}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  );
}

export default Compras;