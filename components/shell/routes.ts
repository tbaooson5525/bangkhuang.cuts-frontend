/** Mỗi mục mang một màu gạch trên bức tường của tiệm. */
export const ROUTES = [
  { key: "dashboard", label: "Tổng quan", tile: "#CA3A3A" },
  { key: "schedule", label: "Lịch hẹn", tile: "#C4932F" },
  { key: "services", label: "Dịch vụ", tile: "#66754F" },
  { key: "staffs", label: "Nhân viên", tile: "#6F655B" },
  { key: "gallery", label: "Thư viện ảnh", tile: "#A8875A" },
  { key: "settings", label: "Cài đặt", tile: "#8F928F" },
  { key: "change-password", label: "Đổi mật khẩu", tile: "#2E2A28" },
] as const;

export type ViewKey = (typeof ROUTES)[number]["key"];

export const isViewKey = (key: string): key is ViewKey =>
  ROUTES.some((r) => r.key === key);
