import { useState } from "react";
import { Outlet } from "react-router-dom";
import BarraDeNavegacion from "./BarraDeNavegacion";
import Footer from "./Footer";
import MenuLateral from "./MenuLateral";

function PaginaPrincipal({ usuario, onLogout }) {
  const [menuAbierto, setMenuAbierto] = useState(true);
  const [opcionActiva, setOpcionActiva] = useState("Vender");

  return (
    <div className="pagina-principal bg-dark">
      <BarraDeNavegacion
        alternarMenu={() => setMenuAbierto(!menuAbierto)}
        usuario={usuario}
        onLogout={onLogout}
      />
      <div className="cuerpo">
        <MenuLateral
          menuAbierto={menuAbierto}
          opcionActiva={opcionActiva}
          seleccionarOpcion={setOpcionActiva}
          usuario={usuario}
        />
        <main className="contenedor-principal">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}

export default PaginaPrincipal;