import { useEffect, useState } from "react";
import Table from "react-bootstrap/Table";
import Badge from "react-bootstrap/Badge";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import Spinner from "react-bootstrap/Spinner";

const estiloSelectOscuro = {
  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3e%3c/svg%3e")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 0.75rem center",
  backgroundSize: "16px 12px",
};

const MEDIOS_PAGO = [
  { value: "efectivo", label: "Efectivo" },
  { value: "transferencia", label: "Transferencia" },
  { value: "mercado_pago", label: "Mercado Pago" },
  { value: "tarjeta", label: "Tarjeta" },
];

const formatearMonto = (valor) => `$${Number(valor || 0).toLocaleString("es-AR")}`;

const formatearFechaHora = (iso) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function Caja() {
  const [estadoCaja, setEstadoCaja] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(null);

  // Abrir caja
  const [saldoInicial, setSaldoInicial] = useState("");
  const [obsApertura, setObsApertura] = useState("");
  const [procesando, setProcesando] = useState(false);

  // Modal nuevo movimiento (egreso/ingreso)
  const [mostrarModalMov, setMostrarModalMov] = useState(false);
  const [tipoMov, setTipoMov] = useState("egreso");
  const [idCategoriaMov, setIdCategoriaMov] = useState("");
  const [medioPagoMov, setMedioPagoMov] = useState("efectivo");
  const [montoMov, setMontoMov] = useState("");
  const [descMov, setDescMov] = useState("");

  // Pestañas y consulta histórica
  const [pestana, setPestana] = useState("actual");
  const [fechaFiltro, setFechaFiltro] = useState("");
  const [historial, setHistorial] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);

  // Estados y carga de saldos (Tesorería General)
  const [saldos, setSaldos] = useState([]);
  const [cuentaEditando, setCuentaEditando] = useState(null);
  const [nuevoSaldoInicial, setNuevoSaldoInicial] = useState("");

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError(null);
      const [resActual, resCat, resSaldos] = await Promise.all([
        fetch("http://localhost:8000/caja/actual"),
        fetch("http://localhost:8000/caja/categorias"),
        fetch("http://localhost:8000/tesoreria/saldos"),
      ]);
      if (!resActual.ok || !resCat.ok || !resSaldos.ok) {
        throw new Error("No se pudieron cargar los datos de caja.");
      }
      const dataActual = await resActual.json();
      const dataCat = await resCat.json();
      const dataSaldos = await resSaldos.json();
      setEstadoCaja(dataActual);
      setCategorias(dataCat);
      setSaldos(dataSaldos);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const cargarHistorial = async (fecha = "") => {
    try {
      setCargandoHistorial(true);
      const url = fecha
        ? `http://localhost:8000/caja/movimientos?fecha=${fecha}`
        : "http://localhost:8000/caja/movimientos";
      const res = await fetch(url);
      if (!res.ok) throw new Error("No se pudo cargar el historial de movimientos.");
      const data = await res.json();
      setHistorial(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargandoHistorial(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (pestana === "historial") {
      cargarHistorial(fechaFiltro);
    }
  }, [pestana, fechaFiltro]);

  const categoriasFiltradas = categorias.filter(
    (c) => c.tipo === tipoMov && !c.es_sistema
  );

  useEffect(() => {
    if (categoriasFiltradas.length > 0) {
      const sigueValida = categoriasFiltradas.some(
        (c) => String(c.id_categoria_movimiento) === idCategoriaMov
      );
      if (!sigueValida) {
        setIdCategoriaMov(String(categoriasFiltradas[0].id_categoria_movimiento));
      }
    } else {
      setIdCategoriaMov("");
    }
  }, [tipoMov, categorias]);

  const handleGuardarSaldoInicial = async (e) => {
    e.preventDefault();
    if (!cuentaEditando) return;
    setError(null);
    setExito(null);
    try {
      setProcesando(true);
      const res = await fetch(
        `http://localhost:8000/tesoreria/saldos/${cuentaEditando.id_cuenta}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ saldo_inicial: Number(nuevoSaldoInicial) || 0 }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "No se pudo actualizar el saldo inicial.");
      setExito(`Saldo inicial actualizado para "${cuentaEditando.nombre}".`);
      setCuentaEditando(null);
      cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const handleAbrirCaja = async (e) => {
    e.preventDefault();
    setError(null);
    setExito(null);
    try {
      setProcesando(true);
      const res = await fetch("http://localhost:8000/caja/abrir", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          saldo_inicial_efectivo: Number(saldoInicial) || 0,
          observaciones: obsApertura.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "No se pudo abrir la caja.");
      setExito("Caja abierta correctamente.");
      setSaldoInicial("");
      setObsApertura("");
      cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const handleRegistrarMovimiento = async (e) => {
    e.preventDefault();
    setError(null);
    setExito(null);

    if (!idCategoriaMov || Number(montoMov) <= 0) {
      setError("Seleccioná una categoría e ingresá un monto mayor a 0.");
      return;
    }

    try {
      setProcesando(true);
      const res = await fetch("http://localhost:8000/caja/movimientos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          id_categoria_movimiento: Number(idCategoriaMov),
          tipo: tipoMov,
          medio_pago: medioPagoMov,
          monto: Number(montoMov),
          descripcion: descMov.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "No se pudo registrar el movimiento.");
      setExito("Movimiento registrado correctamente.");
      setMontoMov("");
      setDescMov("");
      setMostrarModalMov(false);
      cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const handleCerrarCaja = async () => {
    if (!window.confirm("¿Confirmás que querés cerrar la caja actual?")) return;
    setError(null);
    setExito(null);
    try {
      setProcesando(true);
      const res = await fetch("http://localhost:8000/caja/cerrar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "No se pudo cerrar la caja.");
      setExito(
        `Caja #${data.id_caja} cerrada. Efectivo esperado final: ${formatearMonto(
          data.resumen.efectivo_esperado
        )}.`
      );
      cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };
  
  const abierta = estadoCaja?.abierta;
  const resumen = estadoCaja?.resumen;
  const movimientos = estadoCaja?.movimientos || [];

  const totalGeneralTesoreria = saldos.reduce(
    (acc, c) => acc + Number(c.saldo_actual || 0),
    0
  );

  const totalNetoDelDia =
    Number(resumen?.total_ingresos || 0) - Number(resumen?.total_egresos || 0);

  return (
    <section className="mx-5 mt-3 mb-5">
      {/* Encabezado */}
      <article className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex">
          <i className="bi bi-cash-stack text-yellow fs-2 mt-1"></i>
          <div className="d-flex flex-column ms-4">
            <h1 className="text-light">Caja y Tesorería</h1>
            <p className="text-light mb-0">
              Controlá tus saldos reales acumulados y los movimientos de la jornada diaria.
            </p>
          </div>
        </div>

        {abierta && (
          <div className="d-flex gap-2">
            <button
              className="btn btn-producto bg-orange fw-bold"
              onClick={() => {
                setTipoMov("egreso");
                setMostrarModalMov(true);
              }}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Nuevo movimiento
            </button>
            <Button
              variant="outline-danger"
              onClick={handleCerrarCaja}
              disabled={procesando}
            >
              <i className="bi bi-lock me-2"></i>
              Cerrar caja
            </Button>
          </div>
        )}
      </article>

      {error && <div className="alert alert-danger">{error}</div>}
      {exito && <div className="alert alert-success">{exito}</div>}

      {/* =========================================
          BLOQUE 1: TESORERÍA GENERAL (ACUMULADO)
         ========================================= */}
      {!cargando && saldos.length > 0 && (
        <div className="border border-info border-opacity-50 rounded-3 p-3 mb-4 bg-dark bg-opacity-50">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 pb-2 border-bottom border-secondary">
            <div>
              <h5 className="text-info mb-0">
                <i className="bi bi-bank me-2"></i>
                Tesorería General
              </h5>
              <small className="text-secondary">
                Dinero real acumulado en todas tus cuentas (no se reinicia cada día).
              </small>
            </div>
            <div className="text-end mt-2 mt-md-0">
              <div className="small text-secondary">Total disponible (todos los medios)</div>
              <div
                className={`fs-3 fw-bold ${
                  totalGeneralTesoreria < 0 ? "text-danger" : "text-info"
                }`}
              >
                {formatearMonto(totalGeneralTesoreria)}
              </div>
            </div>
          </div>

          <div className="row g-3">
            {saldos.map((c) => (
              <div key={c.id_cuenta} className="col-md-3">
                <div className="bg-dark border border-secondary rounded p-3 d-flex justify-content-between align-items-start h-100">
                  <div>
                    <div className="small text-light">{c.nombre}</div>
                    <div
                      className={`fs-5 fw-bold ${
                        Number(c.saldo_actual) < 0 ? "text-danger" : "text-light"
                      }`}
                    >
                      {formatearMonto(c.saldo_actual)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    title="Editar saldo inicial"
                    onClick={() => {
                      setCuentaEditando(c);
                      setNuevoSaldoInicial(String(c.saldo_inicial));
                    }}
                  >
                    <i className="bi bi-pencil"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================
          BLOQUE 2: CAJA DIARIA (TURNO / JORNADA)
         ========================================= */}
      {cargando ? (
        <div className="text-center my-5">
          <Spinner animation="border" variant="warning" />
        </div>
      ) : !abierta ? (
        <div className="border border-warning border-opacity-50 rounded-3 p-4 bg-dark bg-opacity-50">
          <h5 className="text-warning mb-2">
            <i className="bi bi-calendar-day me-2"></i>
            Caja Diaria — Cerrada
          </h5>
          <p className="text-secondary small mb-4">
            Ingresá el efectivo inicial disponible en caja para abrir la jornada y empezar a registrar ventas y movimientos.
          </p>
          <Form onSubmit={handleAbrirCaja} className="row g-3 align-items-end" data-bs-theme="dark">
            <div className="col-md-4">
              <Form.Label className="small text-secondary">
                Saldo inicial en efectivo ($) *
              </Form.Label>
              <Form.Control
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={saldoInicial}
                onChange={(e) => setSaldoInicial(e.target.value)}
                className="bg-dark text-light border-secondary"
                required
              />
            </div>
            <div className="col-md-5">
              <Form.Label className="small text-secondary">
                Observaciones (opcional)
              </Form.Label>
              <Form.Control
                placeholder="Ej: Cambio inicial de caja"
                value={obsApertura}
                onChange={(e) => setObsApertura(e.target.value)}
                className="bg-dark text-light border-secondary"
              />
            </div>
            <div className="col-md-3">
              <Button
                variant="warning"
                type="submit"
                className="w-100 fw-bold"
                disabled={procesando}
              >
                {procesando ? "Abriendo..." : "Abrir caja"}
              </Button>
            </div>
          </Form>
        </div>
      ) : (
        <div className="border border-warning border-opacity-50 rounded-3 p-3 bg-dark bg-opacity-50">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 pb-2 border-bottom border-secondary">
            <div>
              <h5 className="text-warning mb-0">
                <i className="bi bi-calendar-day me-2"></i>
                Caja Diaria — Turno #{estadoCaja.caja.id_caja}
                <Badge bg="success" className="ms-2 fs-6 fw-normal">
                  Abierta
                </Badge>
              </h5>
              <small className="text-secondary">
                Movimientos correspondientes únicamente a la jornada actual.
              </small>
            </div>
            <div className="text-end mt-2 mt-md-0">
              <div className="small text-light">
                Resultado del día (todos los medios)
              </div>
              <div
                className={`fs-3 fw-bold ${
                  totalNetoDelDia < 0 ? "text-danger" : "text-warning"
                }`}
              >
                {formatearMonto(totalNetoDelDia)}
              </div>
            </div>
          </div>

          {/* Tarjetas KPI (RF-CAJ-006) */}
          <div className="row g-3 mb-3">
            <div className="col-md-3">
              <div className="bg-dark border border-secondary rounded p-3">
                <div className="small text-light">Saldo inicial (efectivo)</div>
                <div className="fs-4 fw-bold text-light">
                  {formatearMonto(resumen?.saldo_inicial_efectivo)}
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="bg-dark border border-secondary rounded p-3">
                <div className="small text-light">Ingresos del día</div>
                <div className="fs-4 fw-bold text-success">
                  {formatearMonto(resumen?.total_ingresos)}
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="bg-dark border border-secondary rounded p-3">
                <div className="small text-light">Egresos del día</div>
                <div className="fs-4 fw-bold text-danger">
                  {formatearMonto(resumen?.total_egresos)}
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="bg-dark border border-secondary rounded p-3">
                <div className="small text-light">Efectivo esperado en cajón</div>
                <div className="fs-4 fw-bold text-warning">
                  {formatearMonto(resumen?.efectivo_esperado)}
                </div>
              </div>
            </div>
          </div>

          {/* Desglose por medio de pago del día */}
          {Object.keys(resumen?.ingresos_por_medio || {}).length > 0 && (
            <div className="bg-dark border border-secondary rounded p-3 mb-4">
              <div className="small text-light mb-2">
                Ingresos del día por medio de pago
              </div>
              <div className="d-flex flex-wrap gap-3">
                {Object.entries(resumen.ingresos_por_medio).map(([medio, monto]) => (
                  <div
                    key={medio}
                    className="bg-black bg-opacity-25 border border-secondary rounded px-3 py-2"
                  >
                    <span className="text-light text-capitalize me-2">
                      {medio.replace("_", " ")}:
                    </span>
                    <span className="fw-semibold text-light">
                      {formatearMonto(monto)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pestañas */}
          <div className="d-flex justify-content-between align-items-center mb-3" data-bs-theme="dark">
            <div className="btn-group">
              <Button
                variant={pestana === "actual" ? "warning" : "outline-secondary"}
                size="sm"
                onClick={() => setPestana("actual")}
              >
                Caja actual
              </Button>
              <Button
                variant={pestana === "historial" ? "warning" : "outline-secondary"}
                size="sm"
                onClick={() => setPestana("historial")}
              >
                Historial por fecha
              </Button>
            </div>

            {pestana === "historial" && (
              <div className="d-flex gap-2 align-items-center">
                <Form.Control
                  size="sm"
                  type="date"
                  value={fechaFiltro}
                  onChange={(e) => setFechaFiltro(e.target.value)}
                  className="bg-dark text-light border-secondary"
                />
                {fechaFiltro && (
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => setFechaFiltro("")}
                  >
                    Limpiar
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Tabla de movimientos */}
          {(pestana === "historial" ? cargandoHistorial : false) ? (
            <div className="text-center my-4">
              <Spinner animation="border" variant="warning" />
            </div>
          ) : (
            <Table responsive striped bordered hover variant="dark" className="align-middle text-center mb-0">
              <thead>
                <tr>
                  <th>Fecha / Hora</th>
                  <th>Tipo</th>
                  <th>Categoría</th>
                  <th>Medio de pago</th>
                  <th className="text-center">Descripción</th>
                  <th className="text-end">Monto</th>
                </tr>
              </thead>
              <tbody>
                {(pestana === "actual" ? movimientos : historial).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-secondary py-4">
                      No hay movimientos registrados.
                    </td>
                  </tr>
                ) : (
                  (pestana === "actual" ? movimientos : historial).map((m) => (
                    <tr key={m.id_movimiento_caja}>
                      <td>{formatearFechaHora(m.fecha_movimiento)}</td>
                      <td>
                        <Badge bg={m.tipo === "ingreso" ? "success" : "danger"}>
                          {m.tipo}
                        </Badge>
                      </td>
                      <td>{m.categoria}</td>
                      <td className="text-capitalize">{m.medio_pago.replace("_", " ")}</td>
                      <td className="text-center">{m.descripcion || "-"}</td>
                      <td
                        className={`text-end fw-semibold ${
                          m.tipo === "ingreso" ? "text-success" : "text-danger"
                        }`}
                      >
                        {m.tipo === "ingreso" ? "+" : "-"}
                        {formatearMonto(m.monto)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          )}
        </div>
      )}

      {/* Modal Nuevo Movimiento (RF-CAJ-003 y RF-CAJ-004) */}
      <Modal
        show={mostrarModalMov}
        onHide={() => setMostrarModalMov(false)}
        centered
        data-bs-theme="dark"
        contentClassName="bg-dark text-light border-secondary"
      >
        <Modal.Header closeButton closeVariant="white" className="border-secondary">
          <Modal.Title>Registrar movimiento de caja</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleRegistrarMovimiento}>
          <Modal.Body>
            <div className="row g-3">
              <div className="col-md-6">
                <Form.Label className="small text-secondary">Tipo *</Form.Label>
                <Form.Select
                  value={tipoMov}
                  onChange={(e) => setTipoMov(e.target.value)}
                  className="bg-dark text-light border-secondary"
                  style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                >
                  <option value="egreso">Egreso (Gasto / Salida)</option>
                  <option value="ingreso">Ingreso manual</option>
                </Form.Select>
              </div>
              <div className="col-md-6">
                <Form.Label className="small text-secondary">Medio de pago *</Form.Label>
                <Form.Select
                  value={medioPagoMov}
                  onChange={(e) => setMedioPagoMov(e.target.value)}
                  className="bg-dark text-light border-secondary"
                  style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                >
                  {MEDIOS_PAGO.map((mp) => (
                    <option key={mp.value} value={mp.value}>
                      {mp.label}
                    </option>
                  ))}
                </Form.Select>
              </div>
              <div className="col-md-6">
                <Form.Label className="small text-secondary">Categoría *</Form.Label>
                <Form.Select
                  value={idCategoriaMov}
                  onChange={(e) => setIdCategoriaMov(e.target.value)}
                  className="bg-dark text-light border-secondary"
                  style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                  required
                >
                  {categoriasFiltradas.map((c) => (
                    <option key={c.id_categoria_movimiento} value={c.id_categoria_movimiento}>
                      {c.nombre}
                    </option>
                  ))}
                </Form.Select>
              </div>
              <div className="col-md-6">
                <Form.Label className="small text-secondary">Monto ($) *</Form.Label>
                <Form.Control
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0"
                  value={montoMov}
                  onChange={(e) => setMontoMov(e.target.value)}
                  className="bg-dark text-light border-secondary text-end"
                  required
                />
              </div>
              <div className="col-12">
                <Form.Label className="small text-secondary">Descripción (opcional)</Form.Label>
                <Form.Control
                  placeholder="Ej: Pago luz mes de diciembre"
                  value={descMov}
                  onChange={(e) => setDescMov(e.target.value)}
                  className="bg-dark text-light border-secondary"
                />
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-secondary">
            <Button variant="secondary" onClick={() => setMostrarModalMov(false)}>
              Cancelar
            </Button>
            <Button variant="warning" type="submit" disabled={procesando}>
              {procesando ? "Guardando..." : "Guardar movimiento"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal editar saldo inicial de cuenta */}
      <Modal
        show={Boolean(cuentaEditando)}
        onHide={() => setCuentaEditando(null)}
        centered
        data-bs-theme="dark"
        contentClassName="bg-dark text-light border-secondary"
      >
        <Modal.Header closeButton closeVariant="white" className="border-secondary">
          <Modal.Title>Saldo inicial — {cuentaEditando?.nombre}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleGuardarSaldoInicial}>
          <Modal.Body>
            <p className="small text-secondary">
              Cargá el dinero real con el que arrancás en esta cuenta. A partir de ahí, las ventas y egresos se suman o descuentan solos.
            </p>
            <Form.Control
              type="number"
              step="0.01"
              value={nuevoSaldoInicial}
              onChange={(e) => setNuevoSaldoInicial(e.target.value)}
              className="bg-dark text-light border-secondary text-end"
              required
            />
          </Modal.Body>
          <Modal.Footer className="border-secondary">
            <Button variant="secondary" onClick={() => setCuentaEditando(null)}>
              Cancelar
            </Button>
            <Button variant="warning" type="submit" disabled={procesando}>
              {procesando ? "Guardando..." : "Guardar saldo inicial"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </section>
  );
}

export default Caja;