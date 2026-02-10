import axios, { AxiosHeaders, type AxiosError } from "axios";
import { toast } from "react-toastify";
import {
  type AuthData,
  type User,
  type ErrorResponse,
  type AxiosRequestConfigWithRetry,
  type LoginResponse,
  type ApiResponse,
  type UpdateProfileData,
  type ChangePasswordData,
  type ResetPasswordData,
} from "@/libs/types/types";
import type { Habit, HabitCheckInPayload, HabitStats, CheckInResponse, Reminder } from "@/libs/types/habit.types";

const API_URL = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL: API_URL,
});

let isRefreshing = false;
let failedQueue: {
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}[] = [];

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  failedQueue = [];
};

api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken");
  if (accessToken) {
    config.headers = new AxiosHeaders(config.headers).set(
      "Authorization",
      `Bearer ${accessToken}`,
    );
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ErrorResponse>) => {
    const originalRequest = error.config as AxiosRequestConfigWithRetry;

    if (!error.response) {
      return Promise.reject(new Error("Network error"));
    }

    if (error.response.status === 429) {
      toast.error("rate limit exceed");
      return Promise.reject(new Error("rate limit exceed"));
    }

    if (originalRequest.url?.includes("/refresh-token")) {
      return Promise.reject(error);
    }

    const isAuthRoute = originalRequest.url?.includes("/login") || originalRequest.url?.includes("/signup");

    if (error.response.status === 401 && !originalRequest._retry && !isAuthRoute) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers = {
            ...originalRequest.headers,
            Authorization: `Bearer ${token}`,
          };
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (!refreshToken) throw error;

        interface RefreshTokenResponse {
          accessToken: string;
          refreshToken: string;
        }

        const { data } = await axios.post<ApiResponse<RefreshTokenResponse>>(
          `${API_URL}/api/auth/refresh-token`,
          { refreshToken },
        );

        if (data.success) {
          localStorage.setItem("accessToken", data.data.accessToken);
          localStorage.setItem("refreshToken", data.data.refreshToken);

          processQueue(null, data.data.accessToken);

          originalRequest.headers = {
            ...originalRequest.headers,
            Authorization: `Bearer ${data.data.accessToken}`,
          };

          return api(originalRequest);
        } else {
          throw new Error(data.message);
        }
      } catch (err) {
        processQueue(err, null);

        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");

        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    let message = "Something went wrong";
    if (error.response.data && typeof error.response.data === "object" && "message" in error.response.data) {
      message = (error.response.data as ErrorResponse).message;
    } else if (typeof error.response.data === "string") {
      message = error.response.data;
    }

    if (message === "please register") {
      toast.error("please register");
    }
    return Promise.reject(new Error(message));
  },
);

export const login = async (data: AuthData): Promise<LoginResponse> => {
  const res = await api.post<ApiResponse<LoginResponse>>(
    "/api/auth/login",
    data,
  );
  return res.data.data;
};

export const signup = async (data: AuthData): Promise<LoginResponse> => {
  const res = await api.post<ApiResponse<LoginResponse>>(
    "/api/auth/signup",
    data,
  );
  return res.data.data;
};

export const forgotPassword = (data: {
  email: string;
}): Promise<ErrorResponse> => api.post("/api/auth/forgot-password", data);

export const resetPassword = (
  data: ResetPasswordData,
): Promise<ErrorResponse> => api.post("/api/auth/reset-password", data);

export const changePassword = (
  data: ChangePasswordData,
): Promise<ErrorResponse> => api.post("/api/auth/change-password", data);

export const getProfile = async (): Promise<User> => {
  const res = await api.get<ApiResponse<User>>("/api/auth/profile");
  return res.data.data;
};

export const updateProfile = async (data: UpdateProfileData): Promise<User> => {
  const res = await api.put<ApiResponse<User>>("/api/auth/profile", data);
  return res.data.data;
};

export const logout = async (): Promise<void> => {
  await api.post("/api/auth/logout");
};

export const getGoogleAuthUrl = async (): Promise<string> => {
  const res = await api.get<ApiResponse<{ url: string }>>("/api/auth/google");
  return res.data.data.url;
};

export const googleLogin = async (code: string): Promise<LoginResponse> => {
  const redirectUri = `${window.location.origin}/api/auth/google/callback`;
  const res = await api.get<ApiResponse<LoginResponse>>(
    `/api/auth/google/callback?code=${code}&redirectUri=${encodeURIComponent(redirectUri)}`,
  );
  return res.data.data;
};

export const habitService = {
  getHabits: async (): Promise<Habit[]> => {
    const { data } = await api.get<ApiResponse<Habit[]>>("/api/habits");
    return data.data;
  },

  createHabit: async (
    payload: Omit<Habit, "id" | "streak" | "bestStreak">,
  ): Promise<Habit> => {
    const { data } = await api.post<ApiResponse<Habit>>("/api/habits", payload);
    return data.data;
  },

  checkIn: async (habitId: number, payload: HabitCheckInPayload): Promise<CheckInResponse> => {
    const { data } = await api.post<ApiResponse<CheckInResponse>>(
      `/api/habits/${habitId}/check-in`,
      payload,
    );
    return data.data;
  },

  updateHabit: async (
    habitId: number,
    payload: Partial<Omit<Habit, "id" | "streak" | "bestStreak">>
  ): Promise<Habit> => {
    const { data } = await api.put<ApiResponse<Habit>>(
      `/api/habits/${habitId}`,
      payload
    );
    return data.data;
  },

  deleteHabit: async (habitId: number): Promise<void> => {
    await api.delete(`/api/habits/${habitId}`);
  },

  getHabitGoals: async (habitId: number): Promise<HabitStats> => {
    const { data } = await api.get<ApiResponse<HabitStats>>(
      `/api/habits/${habitId}/goal`,
    );
    return data.data;
  },

  createReminder: async (habitId: number, time: string): Promise<Reminder> => {
    const { data } = await api.post<ApiResponse<Reminder>>(
      `/api/reminders/${habitId}`,
      { time }
    );
    return data.data;
  },

  getReminders: async (habitId: number): Promise<Reminder[]> => {
    const { data } = await api.get<ApiResponse<Reminder[]>>(
      `/api/reminders/${habitId}`
    );
    return data.data;
  },

  deleteReminder: async (id: number): Promise<void> => {
    await api.delete(`/api/reminders/${id}`);
  },
};
