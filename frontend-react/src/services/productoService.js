import axios from "axios";

const API_URL = "http://localhost:3000/productos";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const obtenerProductos = async () => {
  const response = await axios.get(API_URL, getAuthHeaders());
  return response.data;
};

export const crearProducto = async (producto) => {
  const response = await axios.post(API_URL, producto, getAuthHeaders());
  return response.data;
};

export const actualizarProducto = async (id, producto) => {
  const response = await axios.put(`${API_URL}/${id}`, producto, getAuthHeaders());
  return response.data;
};

export const eliminarProducto = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`, getAuthHeaders());
  return response.data;
};