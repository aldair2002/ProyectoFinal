import { useEffect, useState } from "react";
import {
  obtenerUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
} from "../services/usuarioService";
import "../styles/usuarios.css";

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [editandoId, setEditandoId] = useState(null);

  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
    password: "",
    rol: "vendedor",
    activo: true,
  });

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      const data = await obtenerUsuarios();
      setUsuarios(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar usuarios:", error);
      alert("No se pudieron cargar los usuarios");
    } finally {
      setCargando(false);
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: "",
      correo: "",
      password: "",
      rol: "vendedor",
      activo: true,
    });
    setEditandoId(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editandoId) {
        const dataActualizar = {
          nombre: formData.nombre,
          correo: formData.correo,
          rol: formData.rol,
          activo: formData.activo,
        };

        if (formData.password.trim() !== "") {
          dataActualizar.password = formData.password;
        }

        await actualizarUsuario(editandoId, dataActualizar);
        alert("Usuario actualizado correctamente");
      } else {
        if (!formData.password.trim()) {
          alert("La contraseña es obligatoria");
          return;
        }

        await crearUsuario(formData);
        alert("Usuario creado correctamente");
      }

      resetForm();
      cargarUsuarios();
    } catch (error) {
      console.error("Error al guardar usuario:", error);
      alert(
        error.response?.data?.mensaje ||
          error.response?.data?.error ||
          "Error al guardar usuario"
      );
    }
  };

  const handleEditar = (usuario) => {
    setEditandoId(usuario._id);
    setFormData({
      nombre: usuario.nombre,
      correo: usuario.correo,
      password: "",
      rol: usuario.rol,
      activo: usuario.activo,
    });
  };

  const handleEliminar = async (id) => {
    const confirmado = window.confirm("¿Deseas eliminar este usuario?");
    if (!confirmado) return;

    try {
      await eliminarUsuario(id);
      alert("Usuario eliminado correctamente");
      cargarUsuarios();
    } catch (error) {
      console.error("Error al eliminar usuario:", error);
      alert("No se pudo eliminar el usuario");
    }
  };

  return (
    <div className="usuarios-container">
      <h1 className="usuarios-title">Gestión de Usuarios</h1>

      <form className="usuarios-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="nombre"
          placeholder="Nombre"
          value={formData.nombre}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="correo"
          placeholder="Correo"
          value={formData.correo}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder={editandoId ? "Nueva contraseña (opcional)" : "Contraseña"}
          value={formData.password}
          onChange={handleChange}
        />

        <select name="rol" value={formData.rol} onChange={handleChange}>
          <option value="vendedor">Vendedor</option>
          <option value="admin">Admin</option>
        </select>

        <label className="checkbox-label">
          <input
            type="checkbox"
            name="activo"
            checked={formData.activo}
            onChange={handleChange}
          />
          Activo
        </label>

        <div className="usuarios-form-buttons">
          <button type="submit">
            {editandoId ? "Actualizar Usuario" : "Crear Usuario"}
          </button>

          {editandoId && (
            <button type="button" className="btn-cancelar" onClick={resetForm}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {cargando ? (
        <p>Cargando usuarios...</p>
      ) : (
        <div className="usuarios-table-wrapper">
          <table className="usuarios-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Activo</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario._id}>
                  <td>{usuario.nombre}</td>
                  <td>{usuario.correo}</td>
                  <td>{usuario.rol}</td>
                  <td>{usuario.activo ? "Sí" : "No"}</td>
                  <td>{new Date(usuario.createdAt).toLocaleDateString()}</td>
                  <td className="acciones-cell">
                    <button
                      className="btn-editar"
                      onClick={() => handleEditar(usuario)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn-eliminar"
                      onClick={() => handleEliminar(usuario._id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Usuarios;