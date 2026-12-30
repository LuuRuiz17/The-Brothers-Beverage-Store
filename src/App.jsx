import { Routes, Route, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./styles.css";
import { useState } from "react";
import Login from "./components/Login";
import PaginaPrincipal from "./components/PaginaPrincipal";
import Productos from "./components/Productos";
import Compras from "./components/Compras";
import Ventas from "./components/Ventas";
import Caja from "./components/Caja";
import Vencimientos from "./components/Vencimientos";
import Usuarios from "./components/Usuarios";
import Error404 from "./components/Error404";

function App() {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem("usuario");
    return guardado ? JSON.parse(guardado) : null;
  });

  const handleCerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  };

  if (!usuario) {
    return <Login onLoginExitoso={(u) => setUsuario(u)} />;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <PaginaPrincipal usuario={usuario} onLogout={handleCerrarSesion} />
        }
      >
        {/* Cuando entra a "/", redirige directo a /vender */}
        <Route index element={<Navigate to="/vender" replace />} />

        {/* Rutas disponibles para Admin y Empleado */}
        <Route path="vender" element={<Ventas />} />
        <Route path="productos" element={<Productos />} />

        {/* Rutas exclusivas para Administrador (id_rol === 1) */}
        {usuario.id_rol === 1 && (
          <>
            <Route path="vencimientos" element={<Vencimientos />} />
            <Route path="compras" element={<Compras />} />
            <Route path="caja" element={<Caja />} />
            <Route path="usuarios" element={<Usuarios />} />
          </>
        )}

        {/* Cualquier ruta inexistente o no permitida para el empleado muestra Error404 */}
        <Route path="*" element={<Error404 />} />
      </Route>
    </Routes>
  );
}

export default App;