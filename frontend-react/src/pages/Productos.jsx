import { useEffect, useState } from "react";
import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from "../services/productoService";
import "../styles/Productos.css";

function Productos() {
  const [productos, setProductos] = useState([]);
  const [formData, setFormData] = useState({
    nombre: "",
    codigo: "",
    precio: "",
    stock: "",
  });
  const [editandoId, setEditandoId] = useState(null);
  const [cargando, setCargando] = useState(false);

  const cargarProductos = async () => {
    try {
      setCargando(true);
      const data = await obtenerProductos();
      setProductos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar productos:", error);
      alert("No se pudieron cargar los productos");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const limpiarFormulario = () => {
    setFormData({
      nombre: "",
      codigo: "",
      precio: "",
      stock: "",
    });
    setEditandoId(null);
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  const precio = Number(formData.precio);
  const stock = Number(formData.stock);

  if (precio <= 0) {
    alert("El precio debe ser mayor que 0");
    return;
  }

  if (stock <= 0) {
    alert("El stock debe ser mayor que 0");
    return;
  }

  try {
    const productoPayload = {
      nombre: formData.nombre,
      codigo: formData.codigo,
      precio,
      stock,
    };

    if (editandoId) {
      await actualizarProducto(editandoId, productoPayload);
      alert("Producto actualizado correctamente");
    } else {
      await crearProducto(productoPayload);
      alert("Producto creado correctamente");
    }

    limpiarFormulario();
    cargarProductos();
  } catch (error) {
    console.error("Error al guardar producto:", error);
    console.error("Respuesta backend:", error.response?.data);
    alert(error.response?.data?.mensaje || "Hubo un error al guardar el producto");
  }
};

  const handleEditar = (producto) => {
    setFormData({
      nombre: producto.nombre || "",
      codigo: producto.codigo || "",
      precio: producto.precio || "",
      stock: producto.stock || "",
    });
    setEditandoId(producto._id);
  };

  const handleEliminar = async (id) => {
    const confirmar = window.confirm("¿Deseas eliminar este producto?");
    if (!confirmar) return;

    try {
      await eliminarProducto(id);
      alert("Producto eliminado correctamente");
      cargarProductos();
    } catch (error) {
      console.error("Error al eliminar producto:", error);
      alert("No se pudo eliminar el producto");
    }
  };

  return (
    <div className="productos-page">
      <div className="productos-header">
        <div>
          <h1>Gestion de Productos</h1>
          <p>Gestiona los productos, precios, códigos y stock del sistema.</p>
        </div>

        <div className="productos-badge">
          <span>Total registrados</span>
          <strong>{productos.length}</strong>
        </div>
      </div>

      <div className="productos-grid">
        <div className="productos-card">
          <div className="card-title">
            <h2>{editandoId ? "Editar producto" : "Nuevo producto"}</h2>
            <p>Completa la información del producto para guardarlo en el sistema.</p>
          </div>

          <form onSubmit={handleSubmit} className="productos-form">
            <div className="form-group">
              <label>Nombre</label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Código</label>
              <input
                type="text"
                name="codigo"
                value={formData.codigo}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Precio</label>
                <input
                  type="number"
                  name="precio"
                  value={formData.precio}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Stock</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editandoId ? "Actualizar producto" : "Guardar producto"}
              </button>

              {editandoId && (
                <button
                  type="button"
                  onClick={limpiarFormulario}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="productos-card">
          <div className="card-title">
            <h2>Lista de productos</h2>
            <p>Consulta, edita o elimina los productos registrados.</p>
          </div>

          {cargando ? (
            <div className="empty-box">Cargando productos...</div>
          ) : (
            <div className="tabla-wrapper">
              <table className="productos-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Código</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productos.length > 0 ? (
                    productos.map((producto) => (
                      <tr key={producto._id}>
                        <td>{producto.nombre}</td>
                        <td>{producto.codigo}</td>
                        <td>L. {Number(producto.precio).toFixed(2)}</td>
                        <td>
                          <span
                            className={
                              producto.stock > 0 ? "stock-badge" : "stock-badge stock-empty"
                            }
                          >
                            {producto.stock}
                          </span>
                        </td>
                        <td>
                          <div className="acciones">
                            <button
                              onClick={() => handleEditar(producto)}
                              className="btn-edit"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => handleEliminar(producto._id)}
                              className="btn-delete"
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="sin-datos">
                        No hay productos registrados
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Productos;