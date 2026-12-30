import { NavLink } from "react-router-dom";

const opciones = [
  { nombre: "Vender", icono: "cart3", ruta: "/vender", soloAdmin: false },
  { nombre: "Productos", icono: "box-seam", ruta: "/productos", soloAdmin: false },
  { nombre: "Vencimientos", icono: "calendar-event", ruta: "/vencimientos", soloAdmin: true },
  { nombre: "Compras", icono: "truck", ruta: "/compras", soloAdmin: true },
  { nombre: "Precios", icono: "tags", ruta: "/precios", soloAdmin: true },
  { nombre: "Promos", icono: "percent", ruta: "/promos", soloAdmin: false },
  { nombre: "Caja", icono: "cash-stack", ruta: "/caja", soloAdmin: true },
  { nombre: "Informes", icono: "bar-chart", ruta: "/informes", soloAdmin: true },
  { nombre: "Usuarios", icono: "people", ruta: "/usuarios", soloAdmin: true },
];

function MenuLateral({ menuAbierto, usuario }) {
  const esAdmin = usuario?.id_rol === 1;

  const opcionesVisibles = opciones.filter(
    (opcion) => !opcion.soloAdmin || esAdmin
  );

  return (
    <aside className={`menu-lateral ${menuAbierto ? "" : "oculto"}`}>
      {opcionesVisibles.map((opcion) => (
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