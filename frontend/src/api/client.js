import axios from "axios";
import { useAuthStore } from "../store/authStore";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      // In a real implementation we would call a refresh token endpoint here
      // const refreshToken = useAuthStore.getState().refreshToken;
      // const { data } = await axios.post("/api/auth/refresh", { refresh_token: refreshToken });
      // useAuthStore.getState().login(useAuthStore.getState().user, data.access_token, data.refresh_token);
      // originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
      // return api(originalRequest);
      
      // For now, if 401, logout
      useAuthStore.getState().logout();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
