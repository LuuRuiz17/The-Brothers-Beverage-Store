import { useEffect, useState } from "react";
import Table from "react-bootstrap/Table";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Badge from "react-bootstrap/Badge";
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

function Ventas() {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [carrito, setCarrito] = useState([]);
  const [pagos, setPagos] = useState([{ medio_pago: "efectivo", monto: "" }]);

  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(null);

  const cargarProductos = async () => {
    try {
      setCargando(true);
      const res = await fetch("http://localhost:8000/productos");
      if (!res.ok) throw new Error("No se pudieron cargar los productos.");
      const data = await res.json();
      setProductos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const totalVenta = carrito.reduce(
    (acc, it) => acc + Number(it.cantidad) * Number(it.precio_venta),
    0
  );

  // Mantener el primer pago alineado automáticamente cuando solo hay 1 medio de pago
  useEffect(() => {
    if (pagos.length === 1 && totalVenta > 0) {
      setPagos((prev) => [{ ...prev[0], monto: String(totalVenta) }]);
    } else if (totalVenta === 0 && pagos.length === 1) {
      setPagos((prev) => [{ ...prev[0], monto: "" }]);
    }
  }, [totalVenta, pagos.length]);

  const totalPagos = pagos.reduce((acc, p) => acc + (Number(p.monto) || 0), 0);
  const faltante = totalVenta - totalPagos;

  const agregarAlCarrito = (texto) => {
    setBusqueda(texto);
    setError(null);
    setExito(null);

    const prod = productos.find(
      (p) =>
        `${p.codigo} — ${p.nombre}` === texto ||
        p.codigo.toLowerCase() === texto.trim().toLowerCase()
    );

    if (!prod) return;

    const stockLocal = Number(prod.stock_local) || 0;
    if (stockLocal <= 0) {
      setError(`"${prod.nombre}" no tiene stock disponible en LOCAL.`);
      setBusqueda("");
      return;
    }

    setCarrito((prev) => {
      const existe = prev.find((item) => item.id_producto === prod.id_producto);
      if (existe) {
        if (existe.cantidad + 1 > stockLocal) {
          setError(`Stock máximo alcanzado en LOCAL para "${prod.nombre}" (${stockLocal}).`);
          return prev;
        }
        return prev.map((item) =>
          item.id_producto === prod.id_producto
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          id_producto: prod.id_producto,
          codigo: prod.codigo,
          nombre: prod.nombre,
          unidad_medida: prod.unidad_medida,
          precio_venta: Number(prod.precio_venta),
          stock_local: stockLocal,
          cantidad: 1,
        },
      ];
    });

    setBusqueda("");
  };

  const cambiarCantidad = (idProducto, nuevaCantidad) => {
    const qty = Number(nuevaCantidad);
    if (qty <= 0 || Number.isNaN(qty)) return;

    setCarrito((prev) =>
      prev.map((item) => {
        if (item.id_producto !== idProducto) return item;
        if (qty > item.stock_local) {
          setError(`Solo hay ${item.stock_local} disponibles en LOCAL de "${item.nombre}".`);
          return item;
        }
        setError(null);
        return { ...item, cantidad: qty };
      })
    );
  };

  const quitarDelCarrito = (idProducto) => {
    setCarrito((prev) => prev.filter((item) => item.id_producto !== idProducto));
  };

  const actualizarPago = (index, campo, valor) => {
    setPagos((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [campo]: valor } : p))
    );
  };

  const agregarMedioPago = () => {
    setPagos((prev) => [
      ...prev,
      { medio_pago: "transferencia", monto: faltante > 0 ? String(faltante) : "" },
    ]);
  };

  const quitarMedioPago = (index) => {
    setPagos((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const confirmarVenta = async () => {
    setError(null);
    setExito(null);

    if (carrito.length === 0) {
      setError("Agregá al menos un producto al carrito.");
      return;
    }

    const pagosValidos = pagos
      .filter((p) => Number(p.monto) > 0)
      .map((p) => ({
        medio_pago: p.medio_pago,
        monto: Number(p.monto),
      }));

    if (pagosValidos.length === 0) {
      setError("Ingresá al menos un monto de pago válido.");
      return;
    }

    if (Math.abs(totalPagos - totalVenta) > 0.01) {
      setError(
        `La suma de los pagos ($${totalPagos.toLocaleString("es-AR")}) no coincide con el total ($${totalVenta.toLocaleString("es-AR")}).`
      );
      return;
    }

    try {
      setProcesando(true);
      const res = await fetch("http://localhost:8000/ventas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          descuento_total: 0,
          items: carrito.map((it) => ({
            id_producto: it.id_producto,
            cantidad: Number(it.cantidad),
            precio_unitario: Number(it.precio_venta),
            descuento_linea: 0,
          })),
          pagos: pagosValidos,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "No se pudo registrar la venta.");

      setExito(
        `Venta #${data.id_venta} registrada por $${Number(data.total).toLocaleString("es-AR")}. Stock descontado por FEFO.`
      );
      setCarrito([]);
      setPagos([{ medio_pago: "efectivo", monto: "" }]);
      cargarProductos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <section className="mx-5 mt-3">
      {/* Encabezado */}
      <article className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex">
          <i className="bi bi-cart-check text-yellow fs-2 mt-1"></i>
          <div className="d-flex flex-column ms-4">
            <h1 className="text-light">Vender</h1>
          </div>
        </div>
      </article>

      {error && <div className="alert alert-danger">{error}</div>}
      {exito && <div className="alert alert-success">{exito}</div>}

      {cargando ? (
        <div className="text-center my-5">
          <Spinner animation="border" variant="warning" />
        </div>
      ) : (
        <div className="row g-4" data-bs-theme="dark">
          {/* Columna izquierda: Buscador + Carrito */}
          <div className="col-lg-8">
            <div className="mb-3">
              <Form.Label className="small text-secondary">
                Buscar producto por código o nombre
              </Form.Label>
              <Form.Control
                list="lista-productos-venta"
                placeholder="Ej: A040 o Coca..."
                value={busqueda}
                onChange={(e) => agregarAlCarrito(e.target.value)}
                className="bg-dark text-light border-secondary"
              />
              <datalist id="lista-productos-venta">
                {productos.map((p) => (
                  <option
                    key={p.id_producto}
                    value={`${p.codigo} — ${p.nombre}`}
                  >
                    Stock Local: {Number(p.stock_local)} | ${Number(p.precio_venta).toLocaleString("es-AR")}
                  </option>
                ))}
              </datalist>
            </div>

            <Table responsive striped bordered hover variant="dark" className="align-middle text-center">
              <thead>
                <tr>
                  <th className="text-start">Producto</th>
                  <th>Stock Local</th>
                  <th style={{ width: "110px" }}>Cantidad</th>
                  <th>Precio unit.</th>
                  <th>Subtotal</th>
                  <th style={{ width: "60px" }}></th>
                </tr>
              </thead>
              <tbody>
                {carrito.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-secondary py-4">
                      El carrito está vacío. Buscá un producto arriba para agregarlo.
                    </td>
                  </tr>
                ) : (
                  carrito.map((item) => (
                    <tr key={item.id_producto}>
                      <td className="text-start">
                        <strong>{item.codigo}</strong> — {item.nombre}
                      </td>
                      <td>
                        <Badge bg="secondary">
                          {item.stock_local} {item.unidad_medida === "gramo" ? "g" : "u"}
                        </Badge>
                      </td>
                      <td>
                        <Form.Control
                          size="sm"
                          type="number"
                          min="1"
                          step="1"
                          max={item.stock_local}
                          value={item.cantidad}
                          onChange={(e) =>
                            cambiarCantidad(item.id_producto, e.target.value)
                          }
                          className="bg-dark text-light border-secondary text-center"
                        />
                      </td>
                      <td>${item.precio_venta.toLocaleString("es-AR")}</td>
                      <td className="fw-semibold text-warning">
                        ${(item.cantidad * item.precio_venta).toLocaleString("es-AR")}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => quitarDelCarrito(item.id_producto)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>

          {/* Columna derecha: Resumen y Pagos */}
          <div className="col-lg-4">
            <div className="bg-dark border border-secondary rounded p-3">
              <h5 className="text-light mb-3">Resumen y pago</h5>

              <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom border-secondary">
                <span className="text-secondary">Total a cobrar</span>
                <span className="fs-4 fw-bold text-warning">
                  ${totalVenta.toLocaleString("es-AR")}
                </span>
              </div>

              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small text-secondary">Medios de pago</span>
                <Button
                  size="sm"
                  variant="outline-warning"
                  onClick={agregarMedioPago}
                  disabled={totalVenta === 0}
                >
                  <i className="bi bi-plus-lg me-1"></i>
                  Dividir pago
                </Button>
              </div>

              {pagos.map((p, idx) => (
                <div key={idx} className="d-flex gap-2 mb-2">
                  <Form.Select
                    size="sm"
                    value={p.medio_pago}
                    onChange={(e) =>
                      actualizarPago(idx, "medio_pago", e.target.value)
                    }
                    className="bg-dark text-light border-secondary"
                    style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                  >
                    {MEDIOS_PAGO.map((mp) => (
                      <option key={mp.value} value={mp.value}>
                        {mp.label}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control
                    size="sm"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    value={p.monto}
                    onChange={(e) =>
                      actualizarPago(idx, "monto", e.target.value)
                    }
                    className="bg-dark text-light border-secondary text-end"
                  />
                  {pagos.length > 1 && (
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => quitarMedioPago(idx)}
                    >
                      <i className="bi bi-x-lg"></i>
                    </Button>
                  )}
                </div>
              ))}

              {totalVenta > 0 && Math.abs(faltante) > 0.01 && (
                <div className="small text-warning mt-2">
                  {faltante > 0
                    ? `Faltan $${faltante.toLocaleString("es-AR")}`
                    : `Sobra $${Math.abs(faltante).toLocaleString("es-AR")}`}
                </div>
              )}

              <Button
                variant="warning"
                className="w-100 fw-bold mt-3"
                disabled={procesando || carrito.length === 0}
                onClick={confirmarVenta}
              >
                {procesando ? "Procesando venta..." : "Confirmar venta"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Ventas;