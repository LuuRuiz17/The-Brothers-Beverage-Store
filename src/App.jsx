import { Routes, Route } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';
import "bootstrap-icons/font/bootstrap-icons.css";
import PaginaPrincipal from "./components/PaginaPrincipal";
import Productos from "./components/Productos";
import "./styles.css";
import Vencimientos from "./components/Vencimientos";
import Compras from "./components/Compras";
import Ventas from "./components/Ventas";
import Caja from "./components/Caja";

function App() {
  return (
    <Routes>
      <Route path="/" element={<PaginaPrincipal />}>
        <Route path="productos" element={<Productos />} />
        <Route path="vencimientos" element={<Vencimientos/>}></Route>
        <Route path="compras" element={<Compras/>}></Route>
        <Route path="vender" element={<Ventas/>}></Route>
        <Route path="caja" element={<Caja/>}></Route>
      </Route>
    </Routes>
  );
}

export default App;