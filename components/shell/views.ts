import { lazy, type ComponentType } from "react";
import type { ViewKey } from "./routes";

// Mỗi mục là một chunk riêng, chỉ tải khi cần
const loaders: Record<ViewKey, () => Promise<{ default: ComponentType }>> = {
  dashboard: () => import("@/views/DashboardView"),
  schedule: () => import("@/views/ScheduleView"),
  services: () => import("@/views/ServicesView"),
  staffs: () => import("@/views/StaffsView"),
  gallery: () => import("@/views/GalleryView"),
  settings: () => import("@/views/SettingsView"),
  "change-password": () => import("@/views/ChangePasswordView"),
};

export const VIEWS = Object.fromEntries(
  Object.entries(loaders).map(([key, load]) => [key, lazy(load)]),
) as unknown as Record<ViewKey, ComponentType>;

/** Gọi khi rê chuột / focus vào menu để bấm vào là có ngay. */
export const preloadView = (key: ViewKey) => void loaders[key]();
