import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import notificationApi from "@/api/notificationApi";

export type AdminNotification = {
  id: number;
  title: string;
  body?: string;
  createdAt: string;
  readAt: string | null;
};

export function useNotifications(): AdminNotification[] {
  const { data } = useQuery<AdminNotification[]>({
    queryKey: ["notifications"],
    queryFn: () => notificationApi.list().then((r) => r.data),
  });
  return data ?? [];
}

/** Gọi đúng một lần: nhận tin từ service worker khi có lịch mới. */
export function useLiveBookings() {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type !== "new-booking") return;
      toast.info(e.data.title, { description: e.data.body });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () =>
      navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [queryClient]);
}
