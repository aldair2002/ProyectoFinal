import axios from "axios";

const API_URL = "http://localhost:3000/usuarios";

export const obtenerUsuarios = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const crearUsuario = async (data) => {
  const response = await axios.post(API_URL, data);
  return response.data;
};

export const actualizarUsuario = async (id, data) => {
  const response = await axios.put(`${API_URL}/${id}`, data);
  return response.data;
};

export const eliminarUsuario = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};