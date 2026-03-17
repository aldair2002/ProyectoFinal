import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/sidebar.css";

const Sidebar = () => {
  const { usuario, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div>
        <h2 className="sidebar-title">Sistema de Ventas</h2>
        <p className="sidebar-user">Hola, {usuario?.nombre}</p>
        <p className="sidebar-role">Rol: {usuario?.rol}</p>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="sidebar-link">
            Dashboard
          </Link>

          {(usuario?.rol === "vendedor" || usuario?.rol === "admin") && (
            <Link to="/productos" className="sidebar-link">
              Productos
            </Link>
          )}

          {(usuario?.rol === "vendedor" || usuario?.rol === "admin") && (
            <Link to="/facturacion" className="sidebar-link">
              Facturación
            </Link>
          )}

          {(usuario?.rol === "vendedor" || usuario?.rol === "admin") && (
            <Link to="/historial-ventas" className="sidebar-link">
              Historial de Ventas
            </Link>
          )}

          {(usuario?.rol === "vendedor" || usuario?.rol === "admin") && (
            <Link to="/kardex" className="sidebar-link">
              Kardex
            </Link>
          )}

          {usuario?.rol === "admin" && (
            <Link to="/reportes" className="sidebar-link">
              Reportes
            </Link>
          )}

          {usuario?.rol === "admin" && (
            <Link to="/usuarios" className="sidebar-link">
              Usuarios
            </Link>
          )}
        </nav>
      </div>

      <button className="logout-button" onClick={logout}>
        Cerrar sesión
      </button>
    </aside>
  );
};

export default Sidebar;