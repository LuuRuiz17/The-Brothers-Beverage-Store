import Form from "react-bootstrap/Form";

function Selector({ categorias, categoriaSeleccionada, onCambiarCategoria }) {
  return (
    <Form.Select
      aria-label="Filtrar por categoría"
      className="bg-dark text-light border-secondary"
      style={{
        maxWidth: "280px",
        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3e%3c/svg%3e")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 0.75rem center",
        backgroundSize: "16px 12px",
      }}
      value={categoriaSeleccionada}
      onChange={(e) => onCambiarCategoria(e.target.value)}
    >
      <option value="">Todas las categorías</option>
      {categorias.map((categoria) => (
        <option key={categoria} value={categoria}>
          {categoria}
        </option>
      ))}
    </Form.Select>
  );
}

export default Selector;