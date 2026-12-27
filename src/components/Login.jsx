import Logo from "../img/Logo.png";
import PasswordInput from "./PasswordInput";

function Login() {
  return (
    <main className="vh-100 d-flex justify-content-center align-items-center">
      <section className="d-flex flex-column justify-content-center align-items-center w-75">
        <article className="mb-3">
          <img src={Logo} alt="Logo de The Brothers" width={175} />
        </article>

        <article className="w-50 bg-orange pt-3 rounded-4">
          <div className="bg-dark rounded-bottom-4 login-shadow">
            <div className="text-center py-4">
              <h2 className="text-light pt-4">Iniciar Sesión</h2>

              <p className="fs-6 text-light my-4">
                Accedé a The Brothers Beverage Store
              </p>

              <div>
                <input
                  type="text"
                  placeholder="Usuario"
                  className="w-75 rounded-2 password-input"
                />
                <PasswordInput />
              </div>
              <div className="d-flex flex-column justify-content-center align-items-center">
                <button className="btn w-75 bg-orange btn-orange my-4 p-2 fs-5 fw-bold">
                  Ingresar
                </button>
                <a href="" className="text-light text-center text-decoration-none">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}

export default Login;
