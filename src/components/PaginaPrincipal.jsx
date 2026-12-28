import { useState } from "react";
import BarraDeNavegacion from "./BarraDeNavegacion";
import Footer from "./Footer";
import MenuLateral from "./MenuLateral";
import Productos from "./Productos";

function PaginaPrincipal() {
  const [menuAbierto, setMenuAbierto] = useState(true);
  const [opcionActiva, setOpcionActiva] = useState("Vender");

  return (
    <div className="pagina-principal">
      <BarraDeNavegacion alternarMenu={() => setMenuAbierto(!menuAbierto)} />

      <div className="cuerpo">
        <MenuLateral
          menuAbierto={menuAbierto}
          opcionActiva={opcionActiva}
          seleccionarOpcion={setOpcionActiva}/>
        <main className="contenedor-principal">
            <Productos></Productos>
        </main>
      </div>

      <Footer />
    </div>
  );
}

export default PaginaPrincipal;
