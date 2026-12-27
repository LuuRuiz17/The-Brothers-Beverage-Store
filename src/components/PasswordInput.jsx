import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

function PasswordInput() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="password-container w-75 m-auto my-4">
      <input
        type={showPassword ? "text" : "password"}
        placeholder="Contraseña"
        className="password-input"
      />

      <button
        type="button"
        className="password-button"
        onClick={() => setShowPassword(!showPassword)}
        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
      >
        {showPassword ? <FaEye /> : <FaEyeSlash />}
      </button>
    </div>
  );
}

export default PasswordInput;