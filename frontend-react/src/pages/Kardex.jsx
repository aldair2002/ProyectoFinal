import { useEffect, useState } from "react";
import { obtenerKardex } from "../services/kardexService";
import { obtenerProductos } from "../services/productoService";
import "../styles/kardex.css";

function Kardex() {
  const [movimientos, setMovimientos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [productoId, setProductoId] = useState("");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    cargarKardex();
  }, [productoId]);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [dataKardex, dataProductos] = await Promise.all([
        obtenerKardex(),
        obtenerProductos(),
      ]);

      setMovimientos(Array.isArray(dataKardex) ? dataKardex : []);
      setProductos(Array.isArray(dataProductos) ? dataProductos : []);
    } catch (error) {
      console.error("Error al cargar kardex:", error);
      alert("No se pudo cargar el kardex");
    } finally {
      setCargando(false);
    }
  };

  const cargarKardex = async () => {
    try {
      setCargando(true);
      const data = await obtenerKardex(productoId);
      setMovimientos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al filtrar kardex:", error);
      alert("No se pudo filtrar el kardex");
    } finally {
      setCargando(false);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "-";
    return new Date(fecha).toLocaleString("es-HN");
  };

  return (
    <div className="kardex-container">
      <h1 className="kardex-title">Kardex de Inventario</h1>

      <div className="kardex-filtros">
        <select
          value={productoId}
          onChange={(e) => setProductoId(e.target.value)}
          className="kardex-select"
        >
          <option value="">Todos los productos</option>
          {productos.map((producto) => (
            <option key={producto._id} value={producto._id}>
              {producto.nombre} - {producto.codigo}
            </option>
          ))}
        </select>
      </div>

      {cargando ? (
        <p>Cargando movimientos...</p>
      ) : movimientos.length === 0 ? (
        <p>No hay movimientos registrados.</p>
      ) : (
        <div className="kardex-table-wrapper">
          <table className="kardex-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Producto</th>
                <th>Código</th>
                <th>Movimiento</th>
                <th>Cantidad</th>
                <th>Stock Anterior</th>
                <th>Stock Nuevo</th>
                <th>Motivo</th>
                <th>Referencia</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map((mov) => (
                <tr key={mov._id}>
                  <td>{formatearFecha(mov.fecha)}</td>
                  <td>
                    {mov.productoNombre ||
                      mov.productoId?.nombre ||
                      mov.producto?.nombre ||
                      "Sin producto"}
                  </td>
                  <td>
                    {mov.codigo ||
                      mov.productoId?.codigo ||
                      mov.producto?.codigo ||
                      "-"}
                  </td>
                  <td>{mov.movimiento || mov.tipoMovimiento || "-"}</td>
                  <td>{mov.cantidad ?? 0}</td>
                  <td>{mov.stockAnterior ?? 0}</td>
                  <td>{mov.stockNuevo ?? 0}</td>
                  <td>{mov.motivo || "-"}</td>
                  <td>{mov.referencia || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Kardex;