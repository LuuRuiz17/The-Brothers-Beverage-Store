import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Spinner from "react-bootstrap/Spinner";
import Table from "react-bootstrap/Table";
import Badge from "react-bootstrap/Badge";

function ModalDetalleProducto({ show, idProducto, onHide }) {
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!show || !idProducto) return;

    const obtenerDetalle = async () => {
      try {
        setCargando(true);
        setError(null);
        const res = await fetch(`http://localhost:8000/productos/${idProducto}`);
        if (!res.ok) {
          throw new Error("No se pudo cargar el detalle del producto");
        }
        const data = await res.json();
        setProducto(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    obtenerDetalle();
  }, [show, idProducto]);

  // Helper para formatear cada campo en 2 columnas prolijas
  const Campo = ({ etiqueta, valor }) => (
    <div className="col-md-6">
      <div className="small text-secondary">{etiqueta}</div>
      <div className="fw-semibold">{valor}</div>
    </div>
  );

  // Lógica para adaptar los campos mostrados según la categoría / unidad
  const esPesableOLitro =
    producto &&
    (producto.unidad_medida === "gramo" || producto.unidad_medida === "litro");

  const formatearUnidadBase = (p) => {
    if (p.unidad_medida === "gramo") return `Cada ${Number(p.cantidad_base_precio)} g`;
    if (p.unidad_medida === "litro") return `Cada ${Number(p.cantidad_base_precio)} L`;
    return Number(p.cantidad_base_precio) > 1
      ? `Pack x${Number(p.cantidad_base_precio)} unidades`
      : "Por unidad";
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size="lg"
      contentClassName="bg-dark text-light border-secondary"
    >
      <Modal.Header closeButton closeVariant="white" className="border-secondary">
        <Modal.Title className="d-flex align-items-center gap-2">
          <span>{producto ? producto.nombre : "Detalle del producto"}</span>
          {producto && (
            <Badge bg={producto.activo ? "success" : "secondary"} className="fs-6">
              {producto.activo ? "Activo" : "Inactivo"}
            </Badge>
          )}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {cargando && (
          <div className="text-center my-4">
            <Spinner animation="border" variant="warning" />
            <p className="mt-2">Cargando información...</p>
          </div>
        )}

        {error && <div className="alert alert-danger">{error}</div>}

        {!cargando && !error && producto && (
          <>
            {/* Sección 1: Identificación y clasificación (2 columnas) */}
            <h6 className="text-warning border-bottom border-secondary pb-2 mb-3">
              Información general
            </h6>
            <div className="row g-3 mb-4">
              <Campo etiqueta="Nombre" valor={producto.nombre}/>
              <Campo
                etiqueta="Marca"
                valor={producto.marca || "Sin marca registrada"}
              />
              <Campo
                etiqueta="Categoría"
                valor={producto.categoria_nombre || "Sin categoría"}
              />
              <Campo
                etiqueta="Subcategoría"
                valor={producto.subcategoria_nombre || "Sin subcategoría"}
              />
              <Campo etiqueta="Código interno" valor={producto.codigo} />
              <Campo
                etiqueta="Proveedor asociado"
                valor={producto.proveedor_nombre || "Sin proveedor registrado"}
              />
            </div>

            {/* Sección 2: Precios y estado (2 columnas) */}
            <h6 className="text-warning border-bottom border-secondary pb-2 mb-3">
              Precios y control
            </h6>
            <div className="row g-3 mb-4">
              <Campo
                etiqueta="Costo"
                valor={
                  producto.costo_actual !== null
                    ? `$${Number(producto.costo_actual).toLocaleString("es-AR")}`
                    : "$0"
                }
              />
              <Campo
                etiqueta="Precio de venta"
                valor={
                  producto.precio_venta !== null
                    ? `$${Number(producto.precio_venta).toLocaleString("es-AR")}`
                    : "Sin precio"
                }
              />
              <Campo
                etiqueta="Estado del producto"
                valor={
                  <Badge bg={producto.activo ? "success" : "secondary"}>
                    {producto.activo ? "Activo" : "Inactivo"}
                  </Badge>
                }
              />
              <Campo
                etiqueta="Stock mínimo"
                valor={Number(producto.stock_minimo ?? 0)}
              />

              {/* Campos adaptados: solo se muestran si el producto usa gramos/litros o maneja vencimiento */}
              {esPesableOLitro && (
                <Campo
                  etiqueta="Unidad / Base de precio"
                  valor={formatearUnidadBase(producto)}
                />
              )}
              {producto.maneja_vencimiento && (
                <Campo etiqueta="Control de vencimiento" valor="Sí (por lote)" />
              )}
            </div>

            {/* Sección 3: Presentaciones / Packs (solo se muestra si tiene) */}
            {producto.presentaciones && producto.presentaciones.length > 0 && (
              <>
                <h6 className="text-warning border-bottom border-secondary pb-2 mb-3">
                  Presentaciones / Packs
                </h6>
                <Table
                  responsive
                  striped
                  bordered
                  hover
                  variant="dark"
                  size="sm"
                  className="text-center align-middle mb-0"
                >
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Cantidad / Unidades</th>
                      <th>Precio de venta</th>
                    </tr>
                  </thead>
                  <tbody>
                    {producto.presentaciones.map((pres) => (
                      <tr key={pres.id_presentacion}>
                        <td>{pres.nombre}</td>
                        <td>{Number(pres.cantidad_unidades)}</td>
                        <td>
                          ${Number(pres.precio_venta).toLocaleString("es-AR")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </>
            )}
          </>
        )}
      </Modal.Body>

      <Modal.Footer className="border-secondary">
        <Button variant="secondary" onClick={onHide}>
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ModalDetalleProducto;