import { NavLink } from "react-router-dom";

const opciones = [
  { nombre: "Vender", icono: "cart3", ruta: "/vender" },
  { nombre: "Productos", icono: "box-seam", ruta: "/productos" },
  { nombre: "Vencimientos", icono: "calendar-event", ruta: "/vencimientos" },
  { nombre: "Compras", icono: "truck", ruta: "/compras" },
  { nombre: "Precios", icono: "tags", ruta: "/precios" },
  { nombre: "Promos", icono: "percent", ruta: "/promos" },
  { nombre: "Caja", icono: "cash-stack", ruta: "/caja" },
  { nombre: "Informes", icono: "bar-chart", ruta: "/informes" },
  { nombre: "Usuarios", icono: "people", ruta: "/usuarios" },
];

function MenuLateral({ menuAbierto }) {
  return (
    <aside className={`menu-lateral ${menuAbierto ? "" : "oculto"}`}>
      {opciones.map((opcion) => (
        <NavLink
          key={opcion.nombre}
          to={opcion.ruta}
          className={({ isActive }) =>
            `opcion-menu ${isActive ? "activo" : ""}`
          }
        >
          <i className={`bi bi-${opcion.icono}`}></i>
          {opcion.nombre}
        </NavLink>
      ))}
    </aside>
  );
}

export default MenuLateral;