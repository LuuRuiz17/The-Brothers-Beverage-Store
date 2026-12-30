import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Logo from "../img/Logo.png";

function BarraDeNavegacion({ alternarMenu, usuario, onLogout }) {
  return (
    <Navbar className="bg-body-tertiary" data-bs-theme="dark">
      <button
        className="ms-3 btn btn-menu"
        type="button"
        onClick={alternarMenu}
        aria-label="Abrir o cerrar menú"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="30"
          height="30"
          fill="currentColor"
          className="bi bi-list"
          viewBox="0 0 16 16"
        >
          <path
            fillRule="evenodd"
            d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"
          />
        </svg>
      </button>
      <Container>
        <img src={Logo} alt="Logo de The Brothers" width={60} />

        <a
          href="#home"
          className="ms-3 titulo-navbar fs-4 text-uppercase text-decoration-none"
        >
          The Brothers
        </a>

        <Nav className="ms-auto">
          <Nav.Link href="#home">
            {usuario?.nombre_completo || usuario?.username || "Usuario"}
          </Nav.Link>
          <Nav.Link onClick={onLogout} role="button">
            Cerrar Sesión
          </Nav.Link>
        </Nav>
      </Container>
    </Navbar>
  );
}

export default BarraDeNavegacion;