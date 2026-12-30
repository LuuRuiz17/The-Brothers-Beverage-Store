import { useState } from "react";
import Logo from "../img/Logo.png";
import PasswordInput from "./PasswordInput";

function Login({ onLoginExitoso }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      setCargando(true);
      const res = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Usuario o contraseña incorrectos.");
      }

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("usuario", JSON.stringify(data.usuario));

      onLoginExitoso(data.usuario);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="vh-100 d-flex justify-content-center align-items-center bg-dark">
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

              {error && (
                <div className="alert alert-danger w-75 mx-auto py-2 small">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div>
                  <input
                    type="text"
                    placeholder="Usuario"
                    className="w-75 rounded-2 password-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                  <PasswordInput
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <div className="d-flex flex-column justify-content-center align-items-center">
                  <button
                    type="submit"
                    className="btn w-75 bg-orange btn-orange my-4 p-2 fs-5 fw-bold"
                    disabled={cargando}
                  >
                    {cargando ? "Ingresando..." : "Ingresar"}
                  </button>
                  <a href="" className="text-light text-center text-decoration-none">
                    ¿Olvidaste tu contraseña?
                  </a>
                </div>
              </form>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}

export default Login;