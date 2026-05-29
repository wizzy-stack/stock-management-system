import axios from "axios";

// Standard Axios instance utilizing relatives path. Since both reside on port 3000, this works perfectly out-of-the-box!
const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json"
  }
});

// Automatically inject session tokens to make request authorized (simulation of standard authentication state)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sms_session_token");
  if (token && config.headers) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
