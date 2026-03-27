import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { obtenerReporteVentas } from "../services/ventaService";
import { obtenerProductos } from "../services/productoService";

function Reportes() {
  const [tab, setTab] = useState("facturas");
  const [periodo, setPeriodo] = useState("mes");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [reporteVentas, setReporteVentas] = useState({
    ventas: [],
    resumen: null,
    productosResumen: [],
  });
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    cargarProductos();
    cargarReporteVentas("mes");
  }, []);

  const cargarProductos = async () => {
    try {
      const data = await obtenerProductos();
      setProductos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  };

  const cargarReporteVentas = async (periodoElegido = periodo) => {
    try {
      setCargando(true);

      const data = await obtenerReporteVentas({
        periodo: periodoElegido,
        desde,
        hasta,
      });

      setReporteVentas(data);
    } catch (error) {
      console.error("Error al cargar reporte:", error);
      alert(error.response?.data?.mensaje || "No se pudo generar el reporte");
    } finally {
      setCargando(false);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "-";
    return new Date(fecha).toLocaleString("es-HN");
  };

  const formatearMoneda = (valor) => {
    return Number(valor || 0).toLocaleString("es-HN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const obtenerTextoProductos = (items = []) => {
    if (!items.length) return "-";

    return items
      .map((item) => `${item.nombre || "Producto"} x${item.cantidad || 0}`)
      .join(", ");
  };

  const exportarFacturasPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Reporte de Facturas", 14, 15);

    doc.setFontSize(10);
    doc.text(`Período: ${periodo}`, 14, 22);

    if (reporteVentas.resumen) {
      doc.text(
        `Facturas: ${reporteVentas.resumen.totalFacturas}   Total vendido: L. ${formatearMoneda(
          reporteVentas.resumen.totalVendido
        )}   Productos vendidos: ${reporteVentas.resumen.totalProductosVendidos}`,
        14,
        28
      );
    }

    autoTable(doc, {
      startY: 34,
      head: [[
        "Factura",
        "Fecha",
        "Cliente",
        "Pago",
        "Total",
        "Productos",
      ]],
      body: (reporteVentas.ventas || []).map((venta) => [
        venta.numeroFactura || "-",
        formatearFecha(venta.createdAt),
        venta.clienteNombre || "-",
        venta.metodoPago || "-",
        `L. ${formatearMoneda(venta.total)}`,
        obtenerTextoProductos(venta.items),
      ]),
      styles: {
        fontSize: 8,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [41, 128, 185],
      },
    });

    const finalY = doc.lastAutoTable?.finalY || 40;

    doc.text("Resumen de productos vendidos", 14, finalY + 10);

    autoTable(doc, {
      startY: finalY + 14,
      head: [[
        "Producto",
        "Código",
        "Cantidad vendida",
        "Total vendido",
      ]],
      body: (reporteVentas.productosResumen || []).map((prod) => [
        prod.nombre || "-",
        prod.codigo || "-",
        prod.cantidadVendida || 0,
        `L. ${formatearMoneda(prod.totalVendido)}`,
      ]),
      styles: {
        fontSize: 8,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [39, 174, 96],
      },
    });

    doc.save(`reporte-facturas-${periodo}.pdf`);
  };

  const exportarProductosPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Reporte de Productos", 14, 15);

    const valorInventario = productos.reduce(
      (acc, p) => acc + Number(p.precio || 0) * Number(p.stock || 0),
      0
    );

    doc.setFontSize(10);
    doc.text(`Total productos: ${productos.length}`, 14, 22);
    doc.text(`Valor inventario: L. ${formatearMoneda(valorInventario)}`, 14, 28);

    autoTable(doc, {
      startY: 34,
      head: [[
        "Nombre",
        "Código",
        "Precio",
        "Stock",
        "Activo",
        "Valor inventario",
      ]],
      body: productos.map((producto) => [
        producto.nombre || "-",
        producto.codigo || "-",
        `L. ${formatearMoneda(producto.precio)}`,
        producto.stock ?? 0,
        producto.activo === false ? "No" : "Sí",
        `L. ${formatearMoneda(
          Number(producto.precio || 0) * Number(producto.stock || 0)
        )}`,
      ]),
      styles: {
        fontSize: 8,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [142, 68, 173],
      },
    });

    doc.save("reporte-productos.pdf");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Reportes</h1>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button onClick={() => setTab("facturas")}>Facturas</button>
        <button onClick={() => setTab("productos")}>Productos</button>
      </div>

      {tab === "facturas" && (
        <>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px" }}>
            <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
              <option value="hoy">Hoy</option>
              <option value="semana">Última semana</option>
              <option value="mes">Último mes</option>
              <option value="6meses">Últimos 6 meses</option>
              <option value="personalizado">Personalizado</option>
            </select>

            {periodo === "personalizado" && (
              <>
                <input
                  type="date"
                  value={desde}
                  onChange={(e) => setDesde(e.target.value)}
                />
                <input
                  type="date"
                  value={hasta}
                  min={desde}
                  onChange={(e) => setHasta(e.target.value)}
            
                />
              </>
            )}

            <button onClick={() => cargarReporteVentas(periodo)}>
              Generar reporte
            </button>

            <button onClick={exportarFacturasPDF}>
              Exportar PDF facturas
            </button>
          </div>

          {reporteVentas.resumen && (
            <div style={{ marginBottom: "20px" }}>
              <p><strong>Total facturas:</strong> {reporteVentas.resumen.totalFacturas}</p>
              <p><strong>Total vendido:</strong> L. {formatearMoneda(reporteVentas.resumen.totalVendido)}</p>
              <p><strong>Total productos vendidos:</strong> {reporteVentas.resumen.totalProductosVendidos}</p>
            </div>
          )}

          {cargando ? (
            <p>Cargando reporte...</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th>Factura</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Método de pago</th>
                    <th>Total</th>
                    <th>Productos</th>
                  </tr>
                </thead>
                <tbody>
                  {reporteVentas.ventas?.length ? (
                    reporteVentas.ventas.map((venta) => (
                      <tr key={venta._id}>
                        <td>{venta.numeroFactura}</td>
                        <td>{formatearFecha(venta.createdAt)}</td>
                        <td>{venta.clienteNombre}</td>
                        <td>{venta.metodoPago}</td>
                        <td>L. {formatearMoneda(venta.total)}</td>
                        <td>{obtenerTextoProductos(venta.items)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: "center" }}>
                        No hay facturas en ese período
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {tab === "productos" && (
        <>
          <div style={{ marginBottom: "20px" }}>
            <button onClick={exportarProductosPDF}>
              Exportar PDF productos
            </button>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Código</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Activo</th>
                  <th>Valor inventario</th>
                </tr>
              </thead>
              <tbody>
                {productos.length ? (
                  productos.map((producto) => (
                    <tr key={producto._id}>
                      <td>{producto.nombre}</td>
                      <td>{producto.codigo}</td>
                      <td>L. {formatearMoneda(producto.precio)}</td>
                      <td>{producto.stock}</td>
                      <td>{producto.activo === false ? "No" : "Sí"}</td>
                      <td>
                        L. {formatearMoneda(
                          Number(producto.precio || 0) * Number(producto.stock || 0)
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center" }}>
                      No hay productos registrados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default Reportes;