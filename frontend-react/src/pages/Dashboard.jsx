import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { obtenerProductos } from "../services/productoService";
import { obtenerVentas } from "../services/ventaService";
import { obtenerUsuarios } from "../services/usuarioService";
import {
  FaUsers,
  FaUserCheck,
  FaBoxOpen,
  FaExclamationTriangle,
  FaShoppingCart,
  FaMoneyBillWave,
  FaCalendarDay,
  FaClock,
  FaCashRegister,
  FaClipboardList,
  FaUserTie,
} from "react-icons/fa";
import "../styles/dashboard.css";

function Dashboard() {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDashboard();
  }, []);

  const cargarDashboard = async () => {
    try {
      setCargando(true);

      const promesas = [obtenerProductos(), obtenerVentas()];

      if (usuario?.rol === "admin") {
        promesas.push(obtenerUsuarios());
      }

      const resultados = await Promise.all(promesas);

      setProductos(Array.isArray(resultados[0]) ? resultados[0] : []);
      setVentas(Array.isArray(resultados[1]) ? resultados[1] : []);

      if (usuario?.rol === "admin") {
        setUsuarios(Array.isArray(resultados[2]) ? resultados[2] : []);
      }
    } catch (error) {
      console.error("Error al cargar dashboard:", error);
    } finally {
      setCargando(false);
    }
  };

  const hoy = new Date().toDateString();

  const metricas = useMemo(() => {
    const totalProductos = productos.length;
    const productosActivos = productos.filter((p) => p.activo !== false).length;
    const productosBajoStock = productos.filter((p) => Number(p.stock) <= 5).length;

    const totalVentas = ventas.length;
    const totalVendido = ventas.reduce((acc, venta) => acc + Number(venta.total || 0), 0);

    const ventasHoy = ventas.filter((venta) => {
      const fechaVenta = new Date(venta.fecha || venta.createdAt).toDateString();
      return fechaVenta === hoy;
    });

    const totalVentasHoy = ventasHoy.length;
    const totalVendidoHoy = ventasHoy.reduce(
      (acc, venta) => acc + Number(venta.total || 0),
      0
    );

    const ventasPagadas = ventas.filter((v) => v.estado === "PAGADA").length;
    const ventasPendientes = ventas.filter((v) => v.estado === "PENDIENTE").length;

    const totalUsuarios = usuarios.length;
    const usuariosActivos = usuarios.filter((u) => u.activo).length;

    return {
      totalProductos,
      productosActivos,
      productosBajoStock,
      totalVentas,
      totalVendido,
      totalVentasHoy,
      totalVendidoHoy,
      ventasPagadas,
      ventasPendientes,
      totalUsuarios,
      usuariosActivos,
    };
  }, [productos, ventas, usuarios, hoy]);

  const formatearLempiras = (valor) => `L. ${Number(valor || 0).toFixed(2)}`;

  const tarjetasAdmin = [
    {
      titulo: "Total de Usuarios",
      valor: metricas.totalUsuarios,
      icono: <FaUsers />,
      clase: "card-blue",
    },
    {
      titulo: "Usuarios Activos",
      valor: metricas.usuariosActivos,
      icono: <FaUserCheck />,
      clase: "card-green",
    },
    {
      titulo: "Total de Productos",
      valor: metricas.totalProductos,
      icono: <FaBoxOpen />,
      clase: "card-purple",
    },
    {
      titulo: "Productos Bajo Stock",
      valor: metricas.productosBajoStock,
      icono: <FaExclamationTriangle />,
      clase: "card-orange",
    },
    {
      titulo: "Total de Ventas",
      valor: metricas.totalVentas,
      icono: <FaShoppingCart />,
      clase: "card-cyan",
    },
    {
      titulo: "Total Vendido",
      valor: formatearLempiras(metricas.totalVendido),
      icono: <FaMoneyBillWave />,
      clase: "card-green",
    },
    {
      titulo: "Ventas de Hoy",
      valor: metricas.totalVentasHoy,
      icono: <FaCalendarDay />,
      clase: "card-pink",
    },
    {
      titulo: "Vendido Hoy",
      valor: formatearLempiras(metricas.totalVendidoHoy),
      icono: <FaCashRegister />,
      clase: "card-indigo",
    },
    {
      titulo: "Ventas Pagadas",
      valor: metricas.ventasPagadas,
      icono: <FaUserCheck />,
      clase: "card-teal",
    },
    {
      titulo: "Ventas Pendientes",
      valor: metricas.ventasPendientes,
      icono: <FaClock />,
      clase: "card-red",
    },
  ];

  const tarjetasVendedor = [
    {
      titulo: "Productos Disponibles",
      valor: metricas.productosActivos,
      icono: <FaBoxOpen />,
      clase: "card-purple",
    },
    {
      titulo: "Total de Ventas",
      valor: metricas.totalVentas,
      icono: <FaShoppingCart />,
      clase: "card-cyan",
    },
    {
      titulo: "Ventas de Hoy",
      valor: metricas.totalVentasHoy,
      icono: <FaCalendarDay />,
      clase: "card-pink",
    },
    {
      titulo: "Total Vendido",
      valor: formatearLempiras(metricas.totalVendido),
      icono: <FaMoneyBillWave />,
      clase: "card-green",
    },
    {
      titulo: "Vendido Hoy",
      valor: formatearLempiras(metricas.totalVendidoHoy),
      icono: <FaCashRegister />,
      clase: "card-indigo",
    },
    {
      titulo: "Ventas Pendientes",
      valor: metricas.ventasPendientes,
      icono: <FaClock />,
      clase: "card-red",
    },
  ];

  const accionesAdmin = [
    {
      texto: "Gestionar Usuarios",
      icono: <FaUsers />,
      ruta: "/usuarios",
    },
    {
      texto: "Ver Productos",
      icono: <FaBoxOpen />,
      ruta: "/productos",
    },
    {
      texto: "Nueva Facturación",
      icono: <FaCashRegister />,
      ruta: "/facturacion",
    },
    {
      texto: "Historial de Ventas",
      icono: <FaClipboardList />,
      ruta: "/historial-ventas",
    },
  ];

  const accionesVendedor = [
    {
      texto: "Facturar",
      icono: <FaCashRegister />,
      ruta: "/facturacion",
    },
    {
      texto: "Ver Productos",
      icono: <FaBoxOpen />,
      ruta: "/productos",
    },
    {
      texto: "Historial de Ventas",
      icono: <FaClipboardList />,
      ruta: "/historial-ventas",
    },
    {
      texto: "Mi Panel",
      icono: <FaUserTie />,
      ruta: "/vendedor",
    },
  ];

  const tarjetasMostrar = usuario?.rol === "admin" ? tarjetasAdmin : tarjetasVendedor;
  const accionesMostrar = usuario?.rol === "admin" ? accionesAdmin : accionesVendedor;

  if (cargando) {
    return (
      <div className="dashboard-container">
        <h1 className="dashboard-title">Dashboard</h1>
        <p className="dashboard-subtitle">Cargando información...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">
            Bienvenido, {usuario?.nombre}. Panel principal para {usuario?.rol}.
          </p>
        </div>
      </div>

      <div className="dashboard-grid">
        {tarjetasMostrar.map((tarjeta, index) => (
          <div className={`dashboard-card ${tarjeta.clase}`} key={index}>
            <div className="dashboard-card-top">
              <div className="dashboard-card-icon">{tarjeta.icono}</div>
            </div>
            <h3>{tarjeta.titulo}</h3>
            <p>{tarjeta.valor}</p>
          </div>
        ))}
      </div>

      <div className="dashboard-actions-section">
        <h2 className="dashboard-section-title">Accesos rápidos</h2>
        <div className="dashboard-actions">
          {accionesMostrar.map((accion, index) => (
            <button
              key={index}
              className="dashboard-action-btn"
              onClick={() => navigate(accion.ruta)}
            >
              <span className="dashboard-action-icon">{accion.icono}</span>
              {accion.texto}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;