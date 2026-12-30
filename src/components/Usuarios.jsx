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

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(null);

  // Modal Nuevo Usuario
  const [mostrarModalNuevo, setMostrarModalNuevo] = useState(false);
  const [username, setUsername] = useState("");
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [password, setPassword] = useState("");
  const [idRol, setIdRol] = useState("2"); // Por defecto EMPLEADO

  // Modal Cambiar Contraseña
  const [usuarioPassword, setUsuarioPassword] = useState(null);
  const [passwordNueva, setPasswordNueva] = useState("");

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError(null);
      const [resUsu, resRoles] = await Promise.all([
        fetch("http://localhost:8000/usuarios", { headers: authHeaders() }),
        fetch("http://localhost:8000/roles", { headers: authHeaders() }),
      ]);
      const dataUsu = await resUsu.json();
      const dataRoles = await resRoles.json();
      if (!resUsu.ok)
        throw new Error(
          dataUsu.detail || "No se pudieron cargar los usuarios.",
        );
      if (!resRoles.ok)
        throw new Error(dataRoles.detail || "No se pudieron cargar los roles.");
      setUsuarios(dataUsu);
      setRoles(dataRoles);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleCrearUsuario = async (e) => {
    e.preventDefault();
    setError(null);
    setExito(null);
    try {
      setProcesando(true);
      const res = await fetch("http://localhost:8000/usuarios", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          username: username.trim(),
          nombre_completo: nombreCompleto.trim(),
          password,
          id_rol: Number(idRol),
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.detail || "No se pudo crear el usuario.");
      setExito(`Usuario "${data.usuario.username}" creado correctamente.`);
      setUsername("");
      setNombreCompleto("");
      setPassword("");
      setIdRol("2");
      setMostrarModalNuevo(false);
      cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const handleToggleEstado = async (u) => {
    const accion = u.activo ? "desactivar" : "activar";
    if (
      !window.confirm(
        `¿Confirmás que querés ${accion} a "${u.nombre_completo}"?`,
      )
    )
      return;
    setError(null);
    setExito(null);
    try {
      setProcesando(true);
      const res = await fetch(
        `http://localhost:8000/usuarios/${u.id_usuario}`,
        {
          method: "PATCH",
          headers: authHeaders(),
          body: JSON.stringify({ activo: !u.activo }),
        },
      );
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.detail || `No se pudo ${accion} el usuario.`);
      setExito(`Usuario "${u.username}" actualizado.`);
      cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const handleCambiarPassword = async (e) => {
    e.preventDefault();
    if (!usuarioPassword) return;
    setError(null);
    setExito(null);
    try {
      setProcesando(true);
      const res = await fetch(
        `http://localhost:8000/usuarios/${usuarioPassword.id_usuario}/password`,
        {
          method: "PATCH",
          headers: authHeaders(),
          body: JSON.stringify({ password_nueva: passwordNueva }),
        },
      );
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.detail || "No se pudo cambiar la contraseña.");
      setExito(`Contraseña actualizada para "${usuarioPassword.username}".`);
      setPasswordNueva("");
      setUsuarioPassword(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <section className="mx-5 mt-3 mb-5">
      {/* Encabezado */}
      <article className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex">
          <i className="bi bi-people text-yellow fs-2 mt-1"></i>
          <div className="d-flex flex-column ms-4">
            <h1 className="text-light">Usuarios</h1>
            <p className="text-light mb-0">
              Administrá tu cuenta y la de tus empleados.
            </p>
          </div>
        </div>

        <button
          className="btn btn-producto bg-orange fw-bold"
          onClick={() => setMostrarModalNuevo(true)}
        >
          <i className="bi bi-person-plus me-2"></i>
          Nuevo usuario
        </button>
      </article>

      {error && <div className="alert alert-danger">{error}</div>}
      {exito && <div className="alert alert-success">{exito}</div>}

      {cargando ? (
        <div className="text-center my-5">
          <Spinner animation="border" variant="warning" />
        </div>
      ) : (
        <Table
          responsive
          striped
          bordered
          hover
          variant="dark"
          className="align-middle text-center"
        >
          <thead>
            <tr>
              <th>Usuario</th>
              <th className="text-center">Nombre completo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th style={{ width: "220px" }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-secondary py-4">
                  No hay usuarios registrados.
                </td>
              </tr>
            ) : (
              usuarios.map((u) => (
                <tr key={u.id_usuario}>
                  <td className="fw-semibold">{u.username}</td>
                  <td className="text-center">{u.nombre_completo}</td>
                  <td>
                    <Badge bg={u.id_rol === 1 ? "warning" : "info"} text="dark">
                      {u.rol_nombre ||
                        u.rol ||
                        u.nombre_rol ||
                        (u.id_rol === 1 ? "Administrador" : "Empleado")}
                    </Badge>
                  </td>
                  <td>
                    <Badge bg={u.activo ? "success" : "secondary"}>
                      {u.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </td>
                  <td>
                    <div className="d-flex justify-content-center gap-2">
                      <Button
                        size="sm"
                        variant="outline-warning"
                        title="Cambiar contraseña"
                        onClick={() => {
                          setUsuarioPassword(u);
                          setPasswordNueva("");
                        }}
                      >
                        <i className="bi bi-key"></i>
                      </Button>
                      <Button
                        size="sm"
                        variant={
                          u.activo ? "outline-danger" : "outline-success"
                        }
                        disabled={procesando}
                        onClick={() => handleToggleEstado(u)}
                      >
                        {u.activo ? "Desactivar" : "Activar"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}

      {/* Modal Nuevo Usuario */}
      <Modal
        show={mostrarModalNuevo}
        onHide={() => setMostrarModalNuevo(false)}
        centered
        data-bs-theme="dark"
        contentClassName="bg-dark text-light border-secondary"
      >
        <Modal.Header
          closeButton
          closeVariant="white"
          className="border-secondary"
        >
          <Modal.Title>Crear nuevo usuario</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCrearUsuario}>
          <Modal.Body>
            <div className="row g-3">
              <div className="col-md-6">
                <Form.Label className="small text-secondary">
                  Usuario (login) *
                </Form.Label>
                <Form.Control
                  placeholder="Ej: juan"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-dark text-light border-secondary"
                  required
                />
              </div>
              <div className="col-md-6">
                <Form.Label className="small text-secondary">Rol *</Form.Label>
                <Form.Select
                  value={idRol}
                  onChange={(e) => setIdRol(e.target.value)}
                  className="bg-dark text-light border-secondary"
                  style={{ ...estiloSelectOscuro, color: "#ffffff" }}
                >
                  {roles.map((r) => (
                    <option key={r.id_rol} value={r.id_rol}>
                      {r.nombre}
                    </option>
                  ))}
                </Form.Select>
              </div>
              <div className="col-12">
                <Form.Label className="small text-secondary">
                  Nombre completo *
                </Form.Label>
                <Form.Control
                  placeholder="Ej: Juan Pérez"
                  value={nombreCompleto}
                  onChange={(e) => setNombreCompleto(e.target.value)}
                  className="bg-dark text-light border-secondary"
                  required
                />
              </div>
              <div className="col-12">
                <Form.Label className="small text-secondary">
                  Contraseña inicial *
                </Form.Label>
                <Form.Control
                  type="password"
                  minLength={4}
                  placeholder="Mínimo 4 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-dark text-light border-secondary"
                  required
                />
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-secondary">
            <Button
              variant="secondary"
              onClick={() => setMostrarModalNuevo(false)}
            >
              Cancelar
            </Button>
            <Button variant="warning" type="submit" disabled={procesando}>
              {procesando ? "Creando..." : "Crear usuario"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal Cambiar Contraseña */}
      <Modal
        show={Boolean(usuarioPassword)}
        onHide={() => setUsuarioPassword(null)}
        centered
        data-bs-theme="dark"
        contentClassName="bg-dark text-light border-secondary"
      >
        <Modal.Header
          closeButton
          closeVariant="white"
          className="border-secondary"
        >
          <Modal.Title>
            Cambiar contraseña — {usuarioPassword?.username}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCambiarPassword}>
          <Modal.Body>
            <Form.Label className="small text-secondary">
              Nueva contraseña *
            </Form.Label>
            <Form.Control
              type="password"
              minLength={4}
              placeholder="Mínimo 4 caracteres"
              value={passwordNueva}
              onChange={(e) => setPasswordNueva(e.target.value)}
              className="bg-dark text-light border-secondary"
              required
            />
          </Modal.Body>
          <Modal.Footer className="border-secondary">
            <Button
              variant="secondary"
              onClick={() => setUsuarioPassword(null)}
            >
              Cancelar
            </Button>
            <Button variant="warning" type="submit" disabled={procesando}>
              {procesando ? "Guardando..." : "Guardar contraseña"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </section>
  );
}

export default Usuarios;
