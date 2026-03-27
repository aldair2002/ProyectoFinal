import { useEffect, useState } from "react";
import { obtenerVentas } from "../services/ventaService";
import "../styles/historialVentas.css";

function HistorialVentas() {
  const [ventas, setVentas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtrocontado, setfiltroContado] = useState(false);
  const [filtrocredito, setfiltroCredito] = useState(false);

  useEffect(() => {
    cargarVentas();
  }, []);

  const ventasFiltradas = ventas.filter((venta) => {
  if (!filtrocontado && !filtrocredito) return true;

  const metodo = venta.metodoPago?.toLowerCase();
  const esContado = metodo === "contado";
  const esCredito = metodo === "credito";

  if (filtrocontado && filtrocredito) return esContado || esCredito;
  if (filtrocontado) return esContado;
  if (filtrocredito) return esCredito;

  return true;
});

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
      <p>Filtro por metodo de pago:</p>


     <div className="filtro-container" >
     <label>
     <input
     type="checkbox"
     checked={filtrocontado}
     onChange={(e) => setfiltroContado(e.target.checked)}
        />
     Contado
     </label>


    <label>
    <input
    type="checkbox"
    checked={filtrocredito}
    onChange={(e) => setfiltroCredito(e.target.checked)}
     />
    Crédito
    </label>
  </div>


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
              {ventasFiltradas.map((venta) => (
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