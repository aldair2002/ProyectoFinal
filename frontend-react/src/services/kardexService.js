import axios from "axios";

const API_URL = "http://localhost:3000/kardex";

export const obtenerKardex = async (productoId = "") => {
  const url = productoId ? `${API_URL}?productoId=${productoId}` : API_URL;
  const response = await axios.get(url);
  return response.data;
};