import { useEffect, useState } from "react";
import { obtenerVentas } from "../services/ventaService";
import "../styles/historialVentas.css";

function HistorialVentas() {
  const [ventas, setVentas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarVentas();
  }, []);

  const cargarVentas = async () => {
    try {
      setCargando(true);
      const data = await obtenerVentas();
      setVentas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al obtener ventas:", error);
      alert("No se pudo cargar el historial de ventas");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="historial-container">
      <h1 className="historial-title">Historial de Ventas</h1>

      {cargando ? (
        <p className="historial-message">Cargando ventas...</p>
      ) : ventas.length === 0 ? (
        <p className="historial-message">No hay ventas registradas.</p>
      ) : (
        <div className="tabla-wrapper">
          <table className="historial-table">
            <thead>
              <tr>
                <th>Factura</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Total</th>
                <th>Método</th>
                <th>Estado</th>
                <th>Items</th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((venta) => (
                <tr key={venta._id}>
                  <td>{venta.numeroFactura}</td>
                  <td>{new Date(venta.fecha || venta.createdAt).toLocaleString()}</td>
                  <td>{venta.clienteNombre}</td>
                  <td>L. {Number(venta.total).toFixed(2)}</td>
                  <td>{venta.metodoPago}</td>
                  <td>{venta.estado}</td>
                  <td>
                    {venta.items?.length > 0 ? (
                      <ul className="items-list">
                        {venta.items.map((item, index) => (
                          <li key={index}>
                            {item.nombre} x {item.cantidad} = L.{" "}
                            {Number(item.subtotal).toFixed(2)}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      "Sin items"
                    )}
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

export default HistorialVentas;