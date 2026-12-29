import { Routes, Route } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';
import "bootstrap-icons/font/bootstrap-icons.css";
import PaginaPrincipal from "./components/PaginaPrincipal";
import Productos from "./components/Productos";
import "./styles.css";
import Vencimientos from "./components/Vencimientos";
import Compras from "./components/Compras";

// function Inicio() {
//   return <h1>Inicio</h1>;
// }

// function Vender() {
//   return <h1>Vender</h1>;
// }

// function Compras() {
//   return <h1>Compras</h1>;
// }

function App() {
  return (
    <Routes>
      <Route path="/" element={<PaginaPrincipal />}>
        {/* <Route index element={<Inicio />} />
        <Route path="vender" element={<Vender />} /> */}
        <Route path="productos" element={<Productos />} />
        <Route path="vencimientos" element={<Vencimientos/>}></Route>
        <Route path="compras" element={<Compras/>}></Route>
        {/* <Route path="compras" element={<Compras />} /> */}
      </Route>
    </Routes>
  );
}

export default App;