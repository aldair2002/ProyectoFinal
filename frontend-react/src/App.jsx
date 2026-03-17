import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import Vendedor from "./pages/Vendedor";
import Productos from "./pages/Productos";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Facturacion from "./pages/Facturacion";
import HistorialVentas from "./pages/HistorialVentas";
import Usuarios from "./pages/Usuarios";
import Kardex from "./pages/Kardex";
import Reportes from "./pages/Reporte";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin", "vendedor"]}>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Layout>
              <Admin />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/vendedor"
        element={
          <ProtectedRoute allowedRoles={["vendedor", "admin"]}>
            <Layout>
              <Vendedor />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/productos"
        element={
          <ProtectedRoute allowedRoles={["admin", "vendedor"]}>
            <Layout>
              <Productos />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/facturacion"
        element={
          <ProtectedRoute allowedRoles={["admin", "vendedor"]}>
            <Layout>
              <Facturacion />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/historial-ventas"
        element={
          <ProtectedRoute allowedRoles={["admin", "vendedor"]}>
            <Layout>
              <HistorialVentas />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/usuarios"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Layout>
              <Usuarios />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/kardex"
        element={
          <ProtectedRoute allowedRoles={["admin", "vendedor"]}>
            <Layout>
              <Kardex />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/reportes"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Layout>
              <Reportes />
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App; 