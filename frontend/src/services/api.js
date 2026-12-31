import axios from "axios";

export const TOKEN_STORAGE_KEY = "studyflow_token";
export const USER_STORAGE_KEY = "studyflow_user";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    const isAuthRequest =
      requestUrl.includes("/auth/login") || requestUrl.includes("/auth/register");

    if (status === 401 && !isAuthRequest && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === "ERR_NETWORK" || !error?.response) {
    return "Unable to reach the StudyFlow server. Make sure the backend is running.";
  }
  return fallback;
}

export async function fetchAllTasks(params = {}) {
  const pageSize = 100;
  let page = 1;
  let collected = [];

  while (true) {
    const { data } = await api.get("/tasks", {
      params: { ...params, page, limit: pageSize },
    });
    if (!Array.isArray(data) || data.length === 0) break;
    collected = collected.concat(data);
    if (data.length < pageSize || page >= 10) break;
    page += 1;
  }

  return collected;
}

export const authApi = {
  login: (payload) => api.post("/auth/login", payload),
  register: (payload) => api.post("/auth/register", payload),
  me: () => api.get("/auth/me"),
  updateProfile: (payload) => api.patch("/auth/profile", payload),
  changePassword: (payload) => api.patch("/auth/password", payload),
  deleteAccount: (password) => api.delete("/auth/me", { data: { password } }),
};

export const focusApi = {
  summary: () => api.get("/focus/sessions/summary"),
  record: (payload) => api.post("/focus/sessions", payload),
};

export const tasksApi = {
  stats: () => api.get("/tasks/stats"),
  list: (params) => api.get("/tasks", { params }),
  get: (id) => api.get(`/tasks/${id}`),
  create: (payload) => api.post("/tasks", payload),
  update: (id, payload) => api.put(`/tasks/${id}`, payload),
  remove: (id) => api.delete(`/tasks/${id}`),
};

export const notificationsApi = {
  list: () => api.get("/notifications"),
  unread: () => api.get("/notifications/unread"),
  unreadCount: () => api.get("/notifications/unread/count"),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
  remove: (id) => api.delete(`/notifications/${id}`),
};

export default api;
