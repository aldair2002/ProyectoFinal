import axios from "axios";

const API_URL = "http://localhost:3000/ventas";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const crearVenta = async (venta) => {
  const response = await axios.post(API_URL, venta, getAuthHeaders());
  return response.data;
};

export const obtenerVentas = async () => {
  const response = await axios.get(API_URL, getAuthHeaders());
  return response.data;
};

export const obtenerReporteVentas = async ({
  periodo = "mes",
  desde = "",
  hasta = "",
} = {}) => {
  const params = new URLSearchParams();

  if (periodo) params.append("periodo", periodo);
  if (desde) params.append("desde", desde);
  if (hasta) params.append("hasta", hasta);

  const response = await axios.get(
    `${API_URL}/reporte?${params.toString()}`,
    getAuthHeaders()
  );

  return response.data;
};