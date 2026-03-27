import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginRequest } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import "../styles/login.css";

const Login = () => {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");
    
    try {
      const data = await loginRequest(correo, password);

      login(data.token, data.usuario);

      console.log("Respuesta del backend:", data);

      setMensaje("Credenciales verificadas con exito");

      if (data.usuario.rol === "admin") {
        navigate("/admin");
      } else if (data.usuario.rol === "vendedor") {
        navigate("/vendedor");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      setMensaje(error.message);
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <div className="login-icon">🔐</div>
        <h2></h2>
        <h2>Iniciar sesión</h2>
        <p className="login-subtext">Ingrese sus datos para continuar</p>

        <input
          type="email"
          placeholder="Correo"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Entrar</button>

        {mensaje && <p className="mensaje">{mensaje}</p>}
      </form>
    </div>
  );
};

export default Login;