export type AdminNotification = {
  id: string;
  title: string;
  body?: string;
  createdAt: string;
};

/** Nối nguồn real-time (SSE, WebSocket…) vào đây; giao diện đã sẵn để hiển thị. */
export function useNotifications(): AdminNotification[] {
  return [];
}
