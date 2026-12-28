import BarraDeNavegacion from "./BarraDeNavegacion";
import Footer from "./Footer";

function PaginaPrincipal() {
  return (
    <div className="pagina-principal">
      <BarraDeNavegacion></BarraDeNavegacion>
      <main className="contenedor-principal"></main>
      <Footer></Footer>
    </div>
  );
}

export default PaginaPrincipal;