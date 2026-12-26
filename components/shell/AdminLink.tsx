"use client";

import type { AnchorHTMLAttributes } from "react";
import type { ViewKey } from "./routes";
import { preloadView } from "./views";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { view: ViewKey };

/** Link nội bộ của SPA: đổi URL bằng History API, không gọi lại server. */
export default function AdminLink({ view, onClick, ...props }: Props) {
  const href = `/admin/${view}`;
  return (
    <a
      {...props}
      href={href}
      onPointerEnter={() => preloadView(view)}
      onFocus={() => preloadView(view)}
      onClick={(e) => {
        // giữ nguyên hành vi mở tab mới
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (window.location.pathname !== href) window.history.pushState(null, "", href);
        onClick?.(e);
      }}
    />
  );
}
