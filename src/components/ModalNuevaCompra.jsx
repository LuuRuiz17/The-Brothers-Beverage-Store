import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Table from "react-bootstrap/Table";
import Spinner from "react-bootstrap/Spinner";

const estiloSelectOscuro = {
  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3e%3c/svg%3e")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 0.75rem center",
  backgroundSize: "16px 12px",
};

const hoyISO = () => new Date().toISOString().split("T")[0];

const lineaVacia = () => ({
  id_producto: "",
  busqueda: "",
  cantidad: 1,
  costo_unitario: "",
  codigo_lote: "",
  fecha_vencimiento: "",
});

function ModalNuevaCompra({ show, onHide, onGuardado }) {
  const [proveedores, setProveedores] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [productos, setProductos] = useState([]);

  const [idProveedor, setIdProveedor] = useState("");
  const [idUbicacion, setIdUbicacion] = useState("");
  const [fechaCompra, setFechaCompra] = useState(hoyISO());
  const [comprobante, setComprobante] = useState("");
  const [items, setItems] = useState([lineaVacia()]);

  // Alta rápida de proveedor
  const [mostrandoNuevoProv, setMostrandoNuevoProv] = useState(false);
  const [nuevoProvNombre, setNuevoProvNombre] = useState("");
  const [nuevoProvTel, setNuevoProvTel] = useState("");

  // Pago en Caja / Tesorería
  const [registrarEnCaja, setRegistrarEnCaja] = useState(true);
  const [medioPago, setMedioPago] = useState("");

  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!show) return;

    const cargarCatalogos = async () => {
      try {
        setCargando(true);
        setError(null);
        setMostrandoNuevoProv(false);

        const [resProv, resUbi, resProd] = await Promise.all([
          fetch("http://localhost:8000/proveedores"),
          fetch("http://localhost:8000/ubicaciones"),
          fetch("http://localhost:8000/productos"),
        ]);

        const dataProv = await resProv.json();
        const dataUbi = await resUbi.json();
        const dataProd = await resProd.json();

        setProveedores(dataProv);
        setUbicaciones(dataUbi);
        setProductos(dataProd);

        // Preseleccionar DEPOSITO (o la primera ubicación disponible)
        const deposito = dataUbi.find((u) => u.codigo === "DEPOSITO");
        setIdUbicacion(
          deposito ? deposito.id_ubicacion : (dataUbi[0]?.id_ubicacion ?? ""),
        );
        setIdProveedor("");
        setFechaCompra(hoyISO());
        setComprobante("");
        setItems([lineaVacia()]);
        setRegistrarEnCaja(true);
        setMedioPago("");
      } catch (err) {
        setError("Error al cargar proveedores, ubicaciones o productos.");
      } finally {
        setCargando(false);
      }
    };

    cargarCatalogos();
  }, [show]);

  const handleCrearProveedor = async () => {
    if (!nuevoProvNombre.trim()) return;
    try {
      setError(null);
      const res = await fetch("http://localhost:8000/proveedores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nuevoProvNombre.trim(),
          telefono: nuevoProvTel.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.detail || "No se pudo crear el proveedor.");

      const creado = data.proveedor;
      setProveedores((prev) => [...prev, creado]);
      setIdProveedor(String(creado.id_proveedor));
      setNuevoProvNombre("");
      setNuevoProvTel("");
      setMostrandoNuevoProv(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const agregarFila = () => setItems((prev) => [...prev, lineaVacia()]);

  const quitarFila = (index) => {
    setItems((prev) =>
      prev.length === 1 ? prev : prev.filter((_, i) => i !== index),
    );
  };

  const actualizarFila = (index, campo, valor) => {
    setItems((prev) =>
      prev.map((fila, i) => (i === index ? { ...fila, [campo]: valor } : fila)),
    );
  };

  const handleBuscarProducto = (index, texto) => {
    const prod = productos.find(
      (p) =>
        `${p.codigo} — ${p.nombre}` === texto ||
        p.codigo.toLowerCase() === texto.trim().toLowerCase() ||
        p.nombre.toLowerCase() === texto.trim().toLowerCase(),
    );

    setItems((prev) =>
      prev.map((fila, i) => {
        if (i !== index) return fila;
        return {
          ...fila,
          busqueda: texto,
          id_producto: prod ? String(prod.id_producto) : "",
        };
      }),
    );
  };

  const totalCompra = items.reduce(
    (acc, it) =>
      acc + (Number(it.cantidad) || 0) * (Number(it.costo_unitario) || 0),
    0,
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!idProveedor || !idUbicacion) {
      setError("Seleccioná un proveedor y una ubicación de destino.");
      return;
    }

    if (registrarEnCaja && !medioPago) {
      setError("Seleccioná con qué medio de pago abonaste la compra.");
      return;
    }

    const itemsValidos = items
      .filter((it) => it.id_producto && Number(it.cantidad) > 0)
      .map((it) => ({
        id_producto: Number(it.id_producto),
        cantidad: Number(it.cantidad),
        costo_unitario: Number(it.costo_unitario) || 0,
        codigo_lote: it.codigo_lote.trim() || null,
        fecha_vencimiento: it.fecha_vencimiento || null,
      }));

    if (itemsValidos.length === 0) {
      setError(
        "Agregá al menos un producto válido de la lista con cantidad mayor a 0.",
      );
      return;
    }

    try {
      setGuardando(true);
      const res = await fetch("http://localhost:8000/compras", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          id_proveedor: Number(idProveedor),
          id_ubicacion: Number(idUbicacion),
          fecha_compra: fechaCompra,
          comprobante: comprobante.trim() || null,
          items: itemsValidos,
          registrar_en_caja: registrarEnCaja,
          medio_pago: registrarEnCaja ? medioPago : null,
        }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.detail || "No se pudo registrar la compra.");

      onGuardado();
      onHide();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size="xl"
      data-bs-theme="dark"
      contentClassName="bg-dark text-light border-secondary"
    >
      <Modal.Header
        closeButton
        closeVariant="white"
        className="border-secondary"
      >
        <Modal.Title>Registrar nueva compra</Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {cargando ? (
            <div className="text-center my-4">
              <Spinner animation="border" variant="warning" />
            </div>
          ) : (
            <>
              {error && <div className="alert alert-danger">{error}</div>}

              {/* Datos generales de la compra */}
              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <Form.Label className="small text-secondary">
                    Proveedor *
                  </Form.Label>
                  <div className="d-flex gap-2">
                    <Form.Select
                      value={idProveedor}
                      onChange={(e) => setIdProveedor(e.target.value)}
                      className="bg-dark text-light border-secondary"
                      style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                      required
                    >
                      <option value="">Seleccionar proveedor...</option>
                      {proveedores.map((p) => (
                        <option key={p.id_proveedor} value={p.id_proveedor}>
                          {p.nombre}
                        </option>
                      ))}
                    </Form.Select>
                    <Button
                      variant="outline-warning"
                      title="Nuevo proveedor"
                      onClick={() => setMostrandoNuevoProv((v) => !v)}
                    >
                      <i className="bi bi-plus-lg"></i>
                    </Button>
                  </div>
                </div>

                <div className="col-md-3">
                  <Form.Label className="small text-secondary">
                    Ubicación de destino *
                  </Form.Label>
                  <Form.Select
                    value={idUbicacion}
                    onChange={(e) => setIdUbicacion(e.target.value)}
                    className="bg-dark text-light border-secondary"
                    style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                    required
                  >
                    {ubicaciones.map((u) => (
                      <option key={u.id_ubicacion} value={u.id_ubicacion}>
                        {u.nombre}
                      </option>
                    ))}
                  </Form.Select>
                </div>

                <div className="col-md-2">
                  <Form.Label className="small text-secondary">
                    Fecha
                  </Form.Label>
                  <Form.Control
                    type="date"
                    value={fechaCompra}
                    onChange={(e) => setFechaCompra(e.target.value)}
                    className="bg-dark text-light border-secondary"
                  />
                </div>

                <div className="col-md-3">
                  <Form.Label className="small text-secondary">
                    Comprobante (opcional)
                  </Form.Label>
                  <Form.Control
                    placeholder="Ej: FC-0001-000142"
                    value={comprobante}
                    onChange={(e) => setComprobante(e.target.value)}
                    className="bg-dark text-light border-secondary"
                  />
                </div>
              </div>

              {/* Alta rápida de proveedor */}
              {mostrandoNuevoProv && (
                <div className="row g-2 align-items-end bg-black bg-opacity-25 border border-secondary rounded p-3 mb-3">
                  <div className="col-md-5">
                    <Form.Label className="small text-secondary">
                      Nombre del nuevo proveedor *
                    </Form.Label>
                    <Form.Control
                      size="sm"
                      value={nuevoProvNombre}
                      onChange={(e) => setNuevoProvNombre(e.target.value)}
                      placeholder="Ej: Distribuidora Norte"
                      className="bg-dark text-light border-secondary"
                    />
                  </div>
                  <div className="col-md-4">
                    <Form.Label className="small text-secondary">
                      Teléfono (opcional)
                    </Form.Label>
                    <Form.Control
                      size="sm"
                      value={nuevoProvTel}
                      onChange={(e) => setNuevoProvTel(e.target.value)}
                      placeholder="Ej: 381-555-1234"
                      className="bg-dark text-light border-secondary"
                    />
                  </div>
                  <div className="col-md-3 d-flex gap-2">
                    <Button
                      size="sm"
                      variant="warning"
                      onClick={handleCrearProveedor}
                    >
                      Guardar
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setMostrandoNuevoProv(false)}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}

              {/* Detalle de productos / partidas */}
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="mb-0 text-light">
                  Productos recibidos (partidas)
                </h6>
                <Button
                  variant="outline-warning"
                  size="sm"
                  onClick={agregarFila}
                >
                  <i className="bi bi-plus-lg me-1"></i>
                  Agregar línea
                </Button>
              </div>

              <Table
                responsive
                bordered
                variant="dark"
                className="align-middle mb-0"
              >
                <thead>
                  <tr className="text-center small text-secondary">
                    <th className="text-start" style={{ minWidth: "240px" }}>
                      Producto
                    </th>
                    <th style={{ width: "110px" }}>Cantidad</th>
                    <th style={{ width: "130px" }}>Costo unit. ($)</th>
                    <th style={{ width: "140px" }}>Cód. lote</th>
                    <th style={{ width: "155px" }}>Vencimiento</th>
                    <th style={{ width: "120px" }}>Subtotal</th>
                    <th style={{ width: "50px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((fila, index) => {
                    const subtotal =
                      (Number(fila.cantidad) || 0) *
                      (Number(fila.costo_unitario) || 0);
                    return (
                      <tr key={index}>
                        <td>
                          <Form.Control
                            size="sm"
                            list="lista-productos-compra"
                            placeholder="Escribí código o nombre..."
                            value={fila.busqueda}
                            onChange={(e) =>
                              handleBuscarProducto(index, e.target.value)
                            }
                            className="bg-dark text-light border-secondary"
                          />
                          {!fila.id_producto && fila.busqueda.trim() !== "" && (
                            <div className="small text-warning mt-1">
                              Elegí un producto de la lista
                            </div>
                          )}
                        </td>
                        <td>
                          <Form.Control
                            size="sm"
                            type="number"
                            min="1"
                            step="1"
                            value={fila.cantidad}
                            onChange={(e) =>
                              actualizarFila(index, "cantidad", e.target.value)
                            }
                            className="bg-dark text-light border-secondary text-center"
                          />
                        </td>
                        <td>
                          <Form.Control
                            size="sm"
                            type="number"
                            min="0"
                            step="0.01"
                            value={fila.costo_unitario}
                            onChange={(e) =>
                              actualizarFila(
                                index,
                                "costo_unitario",
                                e.target.value,
                              )
                            }
                            className="bg-dark text-light border-secondary text-end"
                          />
                        </td>
                        <td>
                          <Form.Control
                            size="sm"
                            placeholder="Opcional"
                            value={fila.codigo_lote}
                            onChange={(e) =>
                              actualizarFila(
                                index,
                                "codigo_lote",
                                e.target.value,
                              )
                            }
                            className="bg-dark text-light border-secondary"
                          />
                        </td>
                        <td>
                          <Form.Control
                            size="sm"
                            type="date"
                            value={fila.fecha_vencimiento}
                            onChange={(e) =>
                              actualizarFila(
                                index,
                                "fecha_vencimiento",
                                e.target.value,
                              )
                            }
                            className="bg-dark text-light border-secondary"
                          />
                        </td>
                        <td className="text-end fw-semibold">
                          ${subtotal.toLocaleString("es-AR")}
                        </td>
                        <td className="text-center">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => quitarFila(index)}
                            disabled={items.length === 1}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>

              <datalist id="lista-productos-compra">
                {productos.map((p) => (
                  <option
                    key={p.id_producto}
                    value={`${p.codigo} — ${p.nombre}`}
                  />
                ))}
              </datalist>

              {/* Pago en Caja / Tesorería + Total */}
              <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 border-top border-secondary pt-3 mt-3">
                <div>
                  <Form.Check
                    type="checkbox"
                    id="check-registrar-en-caja"
                    label="Registrar pago ahora (descuenta de Caja / Tesorería)"
                    checked={registrarEnCaja}
                    onChange={(e) => setRegistrarEnCaja(e.target.checked)}
                    className="text-light mb-2"
                  />
                  {registrarEnCaja && (
                    <div style={{ minWidth: "240px" }}>
                      <Form.Label className="small text-secondary mb-1">
                        Medio de pago *
                      </Form.Label>
                      <Form.Select
                        size="sm"
                        value={medioPago}
                        onChange={(e) => setMedioPago(e.target.value)}
                        className="bg-dark text-light border-secondary"
                        style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                        required
                      >
                        <option value="">Seleccionar medio de pago...</option>
                        <option value="efectivo">Efectivo</option>
                        <option value="transferencia">Transferencia</option>
                        <option value="mercado_pago">Mercado Pago</option>
                        <option value="tarjeta">Tarjeta</option>
                      </Form.Select>
                    </div>
                  )}
                </div>

                <h5 className="mb-0 text-light">
                  Total compra:{" "}
                  <span className="text-warning fw-bold">
                    ${totalCompra.toLocaleString("es-AR")}
                  </span>
                </h5>
              </div>
            </>
          )}
        </Modal.Body>

        <Modal.Footer className="border-secondary">
          <Button variant="secondary" onClick={onHide} disabled={guardando}>
            Cancelar
          </Button>
          <Button
            variant="warning"
            type="submit"
            disabled={guardando || cargando}
          >
            {guardando ? "Guardando..." : "Registrar compra"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default ModalNuevaCompra;