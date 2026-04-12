import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000",
});

export const classifyWaste = async (file) => {
  const formData = new FormData();
  formData.append("image", file);
  const { data } = await api.post("/classify", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const fetchBins = async () => {
  const { data } = await api.get("/bins");
  return data;
};

export const updateBins = async (payload) => {
  const { data } = await api.post("/bins/update", payload);
  return data;
};

export const resetBins = async () => {
  const { data } = await api.post("/bins/reset");
  return data;
};

export const askAssistant = async (payload) => {
  const { data } = await api.post("/assistant", payload);
  return data;
};

export const fetchMarketplaceItems = async () => {
  const { data } = await api.get("/marketplace");
  return data;
};

export default api;
