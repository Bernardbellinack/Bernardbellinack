import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Attach JWT on every request
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = Cookies.get("access_token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = Cookies.get("refresh_token");
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_URL}/api/v1/auth/refresh`, {
            refresh_token: refreshToken,
          });
          Cookies.set("access_token", data.access_token, { secure: true, sameSite: "strict" });
          if (original.headers) {
            original.headers.Authorization = `Bearer ${data.access_token}`;
          }
          return api(original);
        } catch {
          Cookies.remove("access_token");
          Cookies.remove("refresh_token");
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// ---- Auth ----
export const authApi = {
  register: (data: { email: string; username: string; password: string; full_name?: string }) =>
    api.post("/auth/register", data),
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  me: () => api.get("/auth/me"),
};

// ---- Courses ----
export const coursesApi = {
  list: (params?: { page?: number; page_size?: number; category?: string; level?: string; search?: string }) =>
    api.get("/courses", { params }),
  getMyCourses: () => api.get("/courses/my"),
  getById: (id: string) => api.get(`/courses/${id}`),
  create: (data: object) => api.post("/courses", data),
  update: (id: string, data: object) => api.patch(`/courses/${id}`, data),
  delete: (id: string) => api.delete(`/courses/${id}`),
  enroll: (courseId: string) => api.post(`/courses/${courseId}/enroll`),
  getEnrollments: (courseId: string) => api.get(`/courses/${courseId}/enrollments`),
  createModule: (courseId: string, data: object) => api.post(`/courses/${courseId}/modules`, data),
  updateModule: (courseId: string, moduleId: string, data: object) =>
    api.patch(`/courses/${courseId}/modules/${moduleId}`, data),
};

// ---- Lessons ----
export const lessonsApi = {
  listByModule: (moduleId: string) => api.get(`/lessons/module/${moduleId}`),
  getById: (id: string) => api.get(`/lessons/${id}`),
  create: (moduleId: string, data: object) => api.post(`/lessons/module/${moduleId}`, data),
  update: (id: string, data: object) => api.patch(`/lessons/${id}`, data),
  delete: (id: string) => api.delete(`/lessons/${id}`),
  updateProgress: (lessonId: string, data: { watch_percentage: number; last_position_seconds: number }) =>
    api.post(`/lessons/${lessonId}/progress`, data),
};

// ---- Exercises ----
export const exercisesApi = {
  listByLesson: (lessonId: string) => api.get(`/exercises/lesson/${lessonId}`),
  create: (lessonId: string, data: object) => api.post(`/exercises/lesson/${lessonId}`, data),
  update: (id: string, data: object) => api.patch(`/exercises/${id}`, data),
  delete: (id: string) => api.delete(`/exercises/${id}`),
  submit: (exerciseId: string, data: { answer: string; time_spent_seconds?: number }) =>
    api.post(`/exercises/${exerciseId}/submit`, data),
};

// ---- Analytics ----
export const analyticsApi = {
  adminSummary: () => api.get("/analytics/admin/summary"),
  adminCourses: () => api.get("/analytics/admin/courses"),
  myActivity: (days?: number) => api.get("/analytics/me/activity", { params: { days } }),
  myCourseProgress: () => api.get("/analytics/me/courses"),
};

// ---- Users ----
export const usersApi = {
  list: (params?: { page?: number; role?: string }) => api.get("/users", { params }),
  getById: (id: string) => api.get(`/users/${id}`),
  updateMe: (data: object) => api.patch("/users/me", data),
  adminUpdate: (id: string, data: object) => api.patch(`/users/${id}`, data),
  deactivate: (id: string) => api.delete(`/users/${id}`),
};
