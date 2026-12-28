"use client";

import { X } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { useQueryClient } from "@tanstack/react-query";
import notificationApi from "@/api/notificationApi";
import PushToggle from "./PushToggle";

export default function NotificationPanel({
  onClose,
}: {
  onClose: () => void;
}) {
  const items = useNotifications();
  const queryClient = useQueryClient();
  const markRead = async () => {
    await notificationApi.markAllRead();
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  return (
    <div className="flex h-full w-[284px] flex-col border-l border-line bg-wall">
      <div className="flex h-14 shrink-0 items-center justify-between pl-5 pr-3">
        <h2 className="text-base font-bold tracking-tight">Thông báo</h2>
        <button
          type="button"
          aria-label="Đóng thông báo"
          onClick={onClose}
          className="grid h-9 w-9 place-items-center rounded-md text-sub hover:bg-paper hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <PushToggle />
      {items.some((n) => !n.readAt) && (
        <button
          type="button"
          onClick={markRead}
          className="self-end px-5 pb-2 text-xs text-sub underline"
        >
          Đánh dấu đã đọc
        </button>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center px-8 pt-20 text-center">
          <div aria-hidden className="grid grid-cols-2 gap-[3px]">
            <span className="h-4 w-4 bg-line" />
            <span className="h-4 w-4 bg-mustard/50" />
            <span className="h-4 w-4 bg-moss/40" />
            <span className="h-4 w-4 bg-line" />
          </div>
          <p className="mt-4 text-sm font-medium">Chưa có thông báo mới</p>
          <p className="mt-1 text-xs text-sub">
            Thông báo của tiệm sẽ hiện ở đây.
          </p>
        </div>
      ) : (
        <ul className="scroll-quiet min-h-0 flex-1 divide-y divide-line overflow-y-auto">
          {items.map((n) => (
            <li
              key={n.id}
              className={`px-5 py-3 text-sm ${n.readAt ? "opacity-60" : "bg-paper"}`}
            >
              <p className="font-bold">{n.title}</p>
              {n.body && <p className="text-sub">{n.body}</p>}
              <time className="text-xs text-sub">
                {new Date(n.createdAt).toLocaleString("vi-VN")}
              </time>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
