import { HOST_API } from "@/lib/constants/host";
import axios from "axios";

export const publicClient = axios.create({
  baseURL: HOST_API,
});

export const adminClient = axios.create({
  baseURL: HOST_API,
  withCredentials: true,
});

let isSigningOut = false;

adminClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const url = error.config?.url ?? "";
    const isAuthEndpoint =
      url.includes("/login") ||
      url.includes("/logout") ||
      url.includes("/admin/change-password");

    if (
      error.response?.status === 401 &&
      !isAuthEndpoint &&
      typeof window !== "undefined" &&
      !isSigningOut
    ) {
      isSigningOut = true;
      await adminClient.post("/admin/logout").catch(() => {});
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);
