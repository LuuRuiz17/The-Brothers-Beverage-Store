
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Logo from "../img/Logo.png";

function BarraDeNavegacion() {
  return (
     <Navbar className="bg-body-tertiary" data-bs-theme="dark">
      <Container >
        <img
          src={Logo}
          alt="Logo de The Brothers"
          width={60}
        />

        <Navbar.Brand
          href="#home"
          className="ms-3 titulo-navbar fs-4 text-uppercase"
        >
          The Brothers
        </Navbar.Brand>

        <Nav className="ms-auto">
          <Nav.Link href="#home">Administrador</Nav.Link>
          <Nav.Link href="#features">Cerrar Sesión</Nav.Link>
        </Nav>

      </Container>
    </Navbar>
  );
}

export default BarraDeNavegacion;
