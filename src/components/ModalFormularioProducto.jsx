import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Spinner from "react-bootstrap/Spinner";

const estadoInicial = {
  codigo: "",
  nombre: "",
  marca: "",
  id_categoria: "",
  id_subcategoria: "",
  unidad_medida: "unidad",
  cantidad_base_precio: 1,
  costo_actual: 0,
  precio_venta: "",
  stock_minimo: 0,
  maneja_vencimiento: false,
};

const estiloSelectOscuro = {
  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3e%3c/svg%3e")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 0.75rem center",
  backgroundSize: "16px 12px",
};

function ModalFormularioProducto({ show, productoEditar, onHide, onGuardado }) {
  const esEdicion = Boolean(productoEditar);

  const [form, setForm] = useState(estadoInicial);
  const [categorias, setCategorias] = useState([]);
  const [subcategorias, setSubcategorias] = useState([]);
  const [codigoOriginal, setCodigoOriginal] = useState("");
  const [prefijoOriginal, setPrefijoOriginal] = useState("");
  const [codigoManual, setCodigoManual] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [generandoCodigo, setGenerandoCodigo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!show) return;

    const cargarDatosIniciales = async () => {
      try {
        setCargando(true);
        setError(null);
        setCodigoManual(false);

        const [resCat, resSub] = await Promise.all([
          fetch("http://localhost:8000/categorias"),
          fetch("http://localhost:8000/subcategorias"),
        ]);

        const dataCat = await resCat.json();
        const dataSub = await resSub.json();
        setCategorias(dataCat);
        setSubcategorias(dataSub);

        if (productoEditar) {
          const resProd = await fetch(
            `http://localhost:8000/productos/${productoEditar.id_producto}`
          );
          const p = await resProd.json();
          setCodigoOriginal(p.codigo || "");
          setPrefijoOriginal(p.codigo ? p.codigo[0] : "");
          setForm({
            codigo: p.codigo || "",
            nombre: p.nombre || "",
            marca: p.marca || "",
            id_categoria: p.id_categoria ?? "",
            id_subcategoria: p.id_subcategoria ?? "",
            unidad_medida: p.unidad_medida === "gramo" ? "gramo" : "unidad",
            cantidad_base_precio: p.cantidad_base_precio ?? 1,
            costo_actual: p.costo_actual ?? 0,
            precio_venta: p.precio_venta ?? "",
            stock_minimo: p.stock_minimo ?? 0,
            maneja_vencimiento: Boolean(p.maneja_vencimiento),
          });
        } else {
          setCodigoOriginal("");
          setPrefijoOriginal("");
          setForm(estadoInicial);
        }
      } catch (err) {
        setError("Error al cargar datos del formulario.");
      } finally {
        setCargando(false);
      }
    };

    cargarDatosIniciales();
  }, [show, productoEditar]);

  // Recomienda o actualiza el código automáticamente al cambiar categoría o subcategoría
  const actualizarCodigo = async (idCategoria, idSubcategoria) => {
    if (!idCategoria) {
      setForm((prev) => ({ ...prev, codigo: "" }));
      return;
    }

    try {
      setGenerandoCodigo(true);
      const query = idSubcategoria ? `?id_subcategoria=${idSubcategoria}` : "";
      const res = await fetch(
        `http://localhost:8000/productos/siguiente-codigo/${idCategoria}${query}`
      );
      if (res.ok) {
        const data = await res.json();
        if (esEdicion && data.prefijo === prefijoOriginal) {
          setForm((prev) => ({ ...prev, codigo: codigoOriginal }));
        } else {
          setForm((prev) => ({ ...prev, codigo: data.codigo }));
        }
      }
    } catch (err) {
      console.error("Error generando código:", err);
    } finally {
      setGenerandoCodigo(false);
    }
  };

  const subcategoriasFiltradas = subcategorias.filter(
    (s) => String(s.id_categoria) === String(form.id_categoria)
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "codigo") {
      // Si el usuario borra todo, vuelve a modo automático; si escribe, queda en manual
      setCodigoManual(value.trim() !== "");
      setForm((prev) => ({ ...prev, codigo: value.toUpperCase() }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "id_categoria" ? { id_subcategoria: "" } : {}),
    }));

    // Solo recomienda/actualiza el código si el usuario no escribió uno propio
    if (!codigoManual) {
      if (name === "id_categoria") {
        actualizarCodigo(value, "");
      } else if (name === "id_subcategoria") {
        actualizarCodigo(form.id_categoria, value);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.codigo.trim() || !form.nombre.trim() || !form.id_categoria) {
      setError("Completá Nombre, Categoría y Código interno.");
      return;
    }

    const payload = {
      codigo: form.codigo.trim().toUpperCase(),
      nombre: form.nombre.trim(),
      marca: form.marca.trim() || null,
      id_categoria: Number(form.id_categoria),
      id_subcategoria: form.id_subcategoria ? Number(form.id_subcategoria) : null,
      unidad_medida: form.unidad_medida,
      cantidad_base_precio:
        form.unidad_medida === "unidad"
          ? 1
          : Number(form.cantidad_base_precio) || 100,
      costo_actual: Number(form.costo_actual) || 0,
      precio_venta:
        form.precio_venta === "" ? null : Number(form.precio_venta),
      stock_minimo: Number(form.stock_minimo) || 0,
      maneja_vencimiento: Boolean(form.maneja_vencimiento),
    };

    try {
      setGuardando(true);
      const url = esEdicion
        ? `http://localhost:8000/productos/${productoEditar.id_producto}`
        : "http://localhost:8000/productos";
      const method = esEdicion ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "No se pudo guardar el producto.");
      }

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
      size="lg"
      data-bs-theme="dark"
      contentClassName="bg-dark text-light border-secondary"
    >
      <Modal.Header closeButton closeVariant="white" className="border-secondary">
        <Modal.Title>
          {esEdicion ? `Editar producto — ${codigoOriginal}` : "Nuevo producto"}
        </Modal.Title>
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

              <div className="row g-3">
                <div className="col-md-8">
                  <Form.Label className="small text-secondary">Nombre *</Form.Label>
                  <Form.Control
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    placeholder="Ej: Agua mineral 1.5L"
                    className="bg-dark text-light border-secondary"
                    style={{ color: "#ffffff" }}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <Form.Label className="small text-secondary">
                    Código interno (sugerido)
                  </Form.Label>
                  <Form.Control
                    name="codigo"
                    value={generandoCodigo ? "Generando..." : form.codigo}
                    onChange={handleChange}
                    placeholder="Elegí categoría o escribí uno..."
                    className="bg-dark text-light border-secondary"
                    style={{ color: "#ffc107" }}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <Form.Label className="small text-secondary">Marca</Form.Label>
                  <Form.Control
                    name="marca"
                    value={form.marca}
                    onChange={handleChange}
                    placeholder="Opcional"
                    className="bg-dark text-light border-secondary"
                    style={{ color: "#ffffff" }}
                  />
                </div>

                <div className="col-md-4">
                  <Form.Label className="small text-secondary">Categoría *</Form.Label>
                  <Form.Select
                    name="id_categoria"
                    value={form.id_categoria}
                    onChange={handleChange}
                    className="bg-dark text-light border-secondary"
                    style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                    required
                  >
                    <option value="">Seleccionar...</option>
                    {categorias.map((c) => (
                      <option key={c.id_categoria} value={c.id_categoria}>
                        {c.nombre}
                      </option>
                    ))}
                  </Form.Select>
                </div>

                <div className="col-md-4">
                  <Form.Label className="small text-secondary">Subcategoría</Form.Label>
                  <Form.Select
                    name="id_subcategoria"
                    value={form.id_subcategoria}
                    onChange={handleChange}
                    className="bg-dark text-light border-secondary"
                    style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                    disabled={subcategoriasFiltradas.length === 0}
                  >
                    <option value="">Sin subcategoría</option>
                    {subcategoriasFiltradas.map((s) => (
                      <option key={s.id_subcategoria} value={s.id_subcategoria}>
                        {s.nombre}
                      </option>
                    ))}
                  </Form.Select>
                </div>

                <div className="col-md-4">
                  <Form.Label className="small text-secondary">Costo ($)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    min="0"
                    name="costo_actual"
                    value={form.costo_actual}
                    onChange={handleChange}
                    className="bg-dark text-light border-secondary"
                    style={{ color: "#ffffff" }}
                  />
                </div>

                <div className="col-md-4">
                  <Form.Label className="small text-secondary">Precio de venta ($)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    min="0"
                    name="precio_venta"
                    value={form.precio_venta}
                    onChange={handleChange}
                    placeholder="Vacío = sin precio"
                    className="bg-dark text-light border-secondary"
                    style={{ color: "#ffffff" }}
                  />
                </div>

                <div className="col-md-4">
                  <Form.Label className="small text-secondary">Stock mínimo</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.001"
                    min="0"
                    name="stock_minimo"
                    value={form.stock_minimo}
                    onChange={handleChange}
                    className="bg-dark text-light border-secondary"
                    style={{ color: "#ffffff" }}
                  />
                </div>

                <div className={form.unidad_medida === "unidad" ? "col-md-12" : "col-md-6"}>
                  <Form.Label className="small text-secondary">¿Cómo se vende?</Form.Label>
                  <Form.Select
                    name="unidad_medida"
                    value={form.unidad_medida}
                    onChange={(e) => {
                      const nuevaUnidad = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        unidad_medida: nuevaUnidad,
                        cantidad_base_precio: nuevaUnidad === "unidad" ? 1 : 100,
                      }));
                    }}
                    className="bg-dark text-light border-secondary"
                    style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                  >
                    <option value="unidad">Por unidad (botella, lata, paquete, etc.)</option>
                    <option value="gramo">Por peso en gramos (ej: fiambres)</option>
                  </Form.Select>
                </div>

                {form.unidad_medida === "gramo" && (
                  <div className="col-md-6">
                    <Form.Label className="small text-secondary">
                      Precio cada cuántos gramos
                    </Form.Label>
                    <Form.Control
                      type="number"
                      step="1"
                      min="1"
                      name="cantidad_base_precio"
                      value={form.cantidad_base_precio}
                      onChange={handleChange}
                      placeholder="Ej: 100"
                      className="bg-dark text-light border-secondary"
                      style={{ color: "#ffffff" }}
                    />
                  </div>
                )}

                <div className="col-12 mt-2">
                  <Form.Check
                    type="checkbox"
                    id="check-vencimiento"
                    name="maneja_vencimiento"
                    label="Maneja fecha de vencimiento (control por lote)"
                    checked={form.maneja_vencimiento}
                    onChange={handleChange}
                  />
                </div>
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
            disabled={guardando || cargando || generandoCodigo}
          >
            {guardando ? "Guardando..." : esEdicion ? "Guardar cambios" : "Crear producto"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default ModalFormularioProducto;