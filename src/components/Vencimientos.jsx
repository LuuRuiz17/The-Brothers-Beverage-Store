import { useState } from "react";
import Table from "react-bootstrap/Table";
import Badge from "react-bootstrap/Badge";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";

const LOTES_INICIALES = [
  {
    id_lote: 1,
    codigo: "F001",
    nombre: "Queso",
    codigo_lote: "L-Q-VENC",
    ubicacion: "Local",
    cantidad: 200,
    unidad_medida: "gramo",
    fecha_vencimiento: "2026-12-20",
    dias_restantes: -9,
  },
  {
    id_lote: 2,
    codigo: "F001",
    nombre: "Queso",
    codigo_lote: "L-Q-001",
    ubicacion: "Local",
    cantidad: 500,
    unidad_medida: "gramo",
    fecha_vencimiento: "2026-12-31",
    dias_restantes: 2,
  },
  {
    id_lote: 3,
    codigo: "A040",
    nombre: "Cerveza Golden imperial Lata",
    codigo_lote: "L-A040-01",
    ubicacion: "Depósito",
    cantidad: 24,
    unidad_medida: "unidad",
    fecha_vencimiento: "2027-03-15",
    dias_restantes: 76,
  },
];

const colorEstado = (estado) => {
  if (estado === "Vencido") return "danger";
  if (estado === "Por vencer") return "warning";
  return "success";
};

function Vencimientos() {
  const [lotes, setLotes] = useState(LOTES_INICIALES);
  const [diasAlerta, setDiasAlerta] = useState(3); // RF-VEN-004: valor inicial 3 días
  const [busqueda, setBusqueda] = useState("");
  const [ubicacion, setUbicacion] = useState("todas");
  const [estadoFiltro, setEstadoFiltro] = useState("todos");

  // Estado para RF-VEN-006 (Modal de pérdida / baja por vencimiento)
  const [lotePerdida, setLotePerdida] = useState(null);
  const [cantidadAfectada, setCantidadAfectada] = useState("");
  const [motivo, setMotivo] = useState("");
  const [errorPerdida, setErrorPerdida] = useState(null);

  const calcularEstado = (diasRestantes) => {
    if (diasRestantes < 0) return "Vencido";
    if (diasRestantes <= diasAlerta) return "Por vencer";
    return "OK";
  };

  // Agregamos estado calculado dinámicamente según diasAlerta
  const lotesConEstado = lotes
    .filter((l) => l.cantidad > 0)
    .map((l) => ({
      ...l,
      estado: calcularEstado(l.dias_restantes),
    }));

  const cantVencidos = lotesConEstado.filter((l) => l.estado === "Vencido").length;
  const cantPorVencer = lotesConEstado.filter((l) => l.estado === "Por vencer").length;
  const cantOk = lotesConEstado.filter((l) => l.estado === "OK").length;

  const lotesFiltrados = lotesConEstado.filter((l) => {
    const coincideTexto =
      l.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      l.codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
      l.codigo_lote.toLowerCase().includes(busqueda.toLowerCase());
    const coincideUbicacion = ubicacion === "todas" || l.ubicacion === ubicacion;
    const coincideEstado = estadoFiltro === "todos" || l.estado === estadoFiltro;
    return coincideTexto && coincideUbicacion && coincideEstado;
  });

  const abrirModalPerdida = (lote) => {
    setLotePerdida(lote);
    setCantidadAfectada(String(lote.cantidad));
    setMotivo(lote.estado === "Vencido" ? "Vencimiento" : "");
    setErrorPerdida(null);
  };

  const handleConfirmarPerdida = (e) => {
    e.preventDefault();
    const cant = Number(cantidadAfectada);

    if (!cant || cant <= 0) {
      setErrorPerdida("La cantidad afectada debe ser mayor a 0.");
      return;
    }
    if (cant > lotePerdida.cantidad) {
      setErrorPerdida("No podés descontar más de la cantidad disponible en la partida.");
      return;
    }
    if (!motivo.trim()) {
      setErrorPerdida("Indicá el motivo de la pérdida.");
      return;
    }

    // Descuenta del inventario disponible (cuando conectemos el back, esto será un POST)
    setLotes((prev) =>
      prev.map((l) =>
        l.id_lote === lotePerdida.id_lote
          ? { ...l, cantidad: Number((l.cantidad - cant).toFixed(3)) }
          : l
      )
    );
    setLotePerdida(null);
  };

  return (
    <section className="mx-5 mt-3">
      {/* Encabezado + RF-VEN-004 (Configuración de días de alerta) */}
      <article className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div className="d-flex">
          <i className="bi bi-calendar-event text-yellow fs-2 mt-1"></i>
          <div className="d-flex flex-column ms-4">
            <h1 className="text-light">Vencimientos</h1>
            <p className="text-light mb-0">
              Controlá los lotes próximos a vencer, alertas y pérdidas (FEFO).
            </p>
          </div>
        </div>

        <div
          className="d-flex align-items-center gap-2 bg-dark border border-secondary rounded px-3 py-2"
          data-bs-theme="dark"
        >
          <span className="small text-secondary text-nowrap">Alertar con</span>
          <Form.Control
            type="number"
            min="0"
            value={diasAlerta}
            onChange={(e) => setDiasAlerta(Math.max(0, Number(e.target.value)))}
            className="bg-dark text-light border-secondary text-center"
            style={{ width: "70px" }}
          />
          <span className="small text-secondary text-nowrap">días de anticipación</span>
        </div>
      </article>

      {/* Tarjetas resumen (RF-VEN-005) */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card bg-dark text-light border-secondary p-3">
            <span className="small text-secondary">Partidas vencidas</span>
            <h3 className="mb-0 mt-1 text-danger">{cantVencidos}</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card bg-dark text-light border-secondary p-3">
            <span className="small text-secondary">
              Próximas a vencer (≤ {diasAlerta} días)
            </span>
            <h3 className="mb-0 mt-1 text-warning">{cantPorVencer}</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card bg-dark text-light border-secondary p-3">
            <span className="small text-secondary">En fecha (OK)</span>
            <h3 className="mb-0 mt-1 text-success">{cantOk}</h3>
          </div>
        </div>
      </div>

      {/* Filtros (RF-VEN-007) */}
      <div className="row g-2 mb-3" data-bs-theme="dark">
        <div className="col-md-6">
          <Form.Control
            placeholder="Buscar por producto, código o partida..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="bg-dark text-light border-secondary"
          />
        </div>
        <div className="col-md-3">
          <Form.Select
            value={ubicacion}
            onChange={(e) => setUbicacion(e.target.value)}
            className="bg-dark text-light border-secondary"
          >
            <option value="todas">Todas las ubicaciones</option>
            <option value="Local">Local</option>
            <option value="Depósito">Depósito</option>
          </Form.Select>
        </div>
        <div className="col-md-3">
          <Form.Select
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
            className="bg-dark text-light border-secondary"
          >
            <option value="todos">Todos los estados</option>
            <option value="Vencido">Vencidos</option>
            <option value="Por vencer">Próximos a vencer</option>
            <option value="OK">En fecha</option>
          </Form.Select>
        </div>
      </div>

      {/* Tabla de partidas */}
      <Table responsive striped bordered hover variant="dark" className="align-middle text-center">
        <thead>
          <tr>
            <th className="text-start">Producto</th>
            <th>Partida / Lote</th>
            <th>Ubicación</th>
            <th>Disponible</th>
            <th>Vencimiento</th>
            <th>Días rest.</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {lotesFiltrados.map((l) => (
            <tr key={l.id_lote}>
              <td className="text-start">
                <strong>{l.codigo}</strong> — {l.nombre}
              </td>
              <td>{l.codigo_lote}</td>
              <td>{l.ubicacion}</td>
              <td>
                {l.cantidad} {l.unidad_medida === "gramo" ? "g" : "u"}
              </td>
              <td>{l.fecha_vencimiento}</td>
              <td className={l.dias_restantes < 0 ? "text-danger fw-bold" : ""}>
                {l.dias_restantes} días
              </td>
              <td>
                <Badge bg={colorEstado(l.estado)}>{l.estado}</Badge>
              </td>
              <td>
                <button
                  className="btn btn-sm btn-outline-danger"
                  title="Registrar pérdida / baja"
                  onClick={() => abrirModalPerdida(l)}
                >
                  <i className="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Modal RF-VEN-006: Registro de pérdidas por vencimiento */}
      <Modal
        show={Boolean(lotePerdida)}
        onHide={() => setLotePerdida(null)}
        centered
        data-bs-theme="dark"
        contentClassName="bg-dark text-light border-secondary"
      >
        <Modal.Header closeButton closeVariant="white" className="border-secondary">
          <Modal.Title>Registrar pérdida / baja</Modal.Title>
        </Modal.Header>

        {lotePerdida && (
          <Form onSubmit={handleConfirmarPerdida}>
            <Modal.Body>
              {errorPerdida && <div className="alert alert-danger">{errorPerdida}</div>}

              <div className="mb-3">
                <div className="small text-secondary">Producto</div>
                <div className="fw-semibold">
                  {lotePerdida.codigo} — {lotePerdida.nombre}
                </div>
              </div>

              <div className="mb-3">
                <div className="small text-secondary">Partida / Ubicación</div>
                <div className="fw-semibold">
                  {lotePerdida.codigo_lote} ({lotePerdida.ubicacion}) — Disponible:{" "}
                  {lotePerdida.cantidad}{" "}
                  {lotePerdida.unidad_medida === "gramo" ? "g" : "u"}
                </div>
              </div>

              <div className="mb-3">
                <Form.Label className="small text-secondary">
                  Cantidad afectada *
                </Form.Label>
                <Form.Control
                  type="number"
                  step="0.001"
                  min="0.001"
                  max={lotePerdida.cantidad}
                  value={cantidadAfectada}
                  onChange={(e) => setCantidadAfectada(e.target.value)}
                  className="bg-dark text-light border-secondary"
                  required
                />
              </div>

              <div className="mb-2">
                <Form.Label className="small text-secondary">Motivo *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ej: Vencimiento, envase roto, pérdida..."
                  className="bg-dark text-light border-secondary"
                  required
                />
              </div>
            </Modal.Body>

            <Modal.Footer className="border-secondary">
              <Button variant="secondary" onClick={() => setLotePerdida(null)}>
                Cancelar
              </Button>
              <Button variant="danger" type="submit">
                Confirmar baja
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>
    </section>
  );
}

export default Vencimientos;