"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  disablePush,
  enablePush,
  getPushState,
  type PushState,
} from "@/lib/push";

export default function PushToggle() {
  const [state, setState] = useState<PushState>();

  useEffect(() => {
    getPushState()
      .then(setState)
      .catch(() => setState("off"));
  }, []);

  const toggle = async () => {
    try {
      if (state === "on") {
        await disablePush();
        setState("off");
      } else setState(await enablePush());
    } catch {
      toast.error("Không đổi được cài đặt thông báo, thử lại nhé");
    }
  };

  if (!state) return null;
  if (state === "unsupported")
    return (
      <p className="px-5 pb-3 text-xs text-sub">
        Thiết bị chưa hỗ trợ. Trên iPhone, hãy thêm trang vào màn hình chính.
      </p>
    );
  if (state === "denied")
    return (
      <p className="px-5 pb-3 text-xs text-sub">
        Thông báo đang bị chặn. Hãy mở lại trong cài đặt trình duyệt.
      </p>
    );

  return (
    <button
      type="button"
      onClick={toggle}
      className="mx-5 mb-3 rounded-md border border-line px-3 py-2 text-sm font-medium hover:bg-paper"
    >
      {state === "on"
        ? "Tắt thông báo trên máy này"
        : "Bật thông báo trên máy này"}
    </button>
  );
}
