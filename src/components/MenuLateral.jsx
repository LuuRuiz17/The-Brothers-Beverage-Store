const opciones = [
  { nombre: "Vender", icono: "cart3" },
  { nombre: "Productos", icono: "box-seam" },
  { nombre: "Vencimientos", icono: "calendar-event" },
  { nombre: "Compras", icono: "truck" },
  { nombre: "Precios", icono: "tags" },
  { nombre: "Promos", icono: "percent" },
  { nombre: "Caja", icono: "cash-stack" },
  { nombre: "Informes", icono: "bar-chart" },
  { nombre: "Usuarios", icono: "people" },
];

function MenuLateral({ menuAbierto, opcionActiva, seleccionarOpcion }) {
  return (
    <aside
      id="menuLateral"
      className={`menu-lateral ${menuAbierto ? "" : "oculto"}`}
    >
      {opciones.map((opcion) => (
        <a
          key={opcion.nombre}
          href={`#${opcion.nombre.toLowerCase()}`}
          className={`opcion-menu ${
            opcionActiva === opcion.nombre ? "activo" : ""
          }`}
          onClick={() => seleccionarOpcion(opcion.nombre)}
        >
          <i className={`bi bi-${opcion.icono}`}></i>
          {opcion.nombre}
        </a>
      ))}
    </aside>
  );
}

export default MenuLateral;
