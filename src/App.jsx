import { Routes, Route } from "react-router-dom";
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
        <Route path="productos" element={<Productos />} />
        <Route path="vencimientos" element={<Vencimientos />} />
        <Route path="compras" element={<Compras />} />
        <Route path="vender" element={<Ventas />} />
        <Route path="caja" element={<Caja />} />
        {usuario.id_rol === 1 && (
          <Route path="usuarios" element={<Usuarios />} />
        )}
      </Route>
    </Routes>
  );
}

export default App;
