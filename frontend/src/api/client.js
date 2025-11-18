import axios from "axios";

const fallbackBaseUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:3000"
    : "https://vishalmart.onrender.com");

const client = axios.create({
  baseURL: fallbackBaseUrl,
  timeout: 12000,
});

client.interceptors.request.use((config) => {
  const raw = localStorage.getItem("vishalmart_session");
  if (raw) {
    try {
      const session = JSON.parse(raw);
      if (session?.token) {
        config.headers.Authorization = `Bearer ${session.token}`;
      }
    } catch {
      // ignore malformed session
    }
  }
  return config;
});

export default client;

