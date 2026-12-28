"use client";

import { Suspense, useEffect, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { Bell, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { cn } from "@/lib/utils";
import NotificationPanel from "./NotificationPanel";
import { ROUTES } from "./routes";
import Sidebar from "./Sidebar";
import { VIEWS } from "./views";
import { useLiveBookings, useNotifications } from "@/hooks/useNotifications";

const SIDEBAR_KEY = "bk-admin-sidebar";
const DESKTOP = "(min-width: 1024px)";

function readCollapsed() {
  try {
    const saved = localStorage.getItem(SIDEBAR_KEY);
    if (saved) return saved === "collapsed";
  } catch {}
  return window.innerWidth < 1280;
}

const BAR_BUTTON =
  "relative h-9 w-9 place-items-center rounded-md text-sub hover:bg-wall hover:text-ink";

export default function AdminApp() {
  const pathname = usePathname();
  const found = ROUTES.findIndex((r) => pathname === `/admin/${r.key}`);
  const index = Math.max(found, 0);
  const route = ROUTES[index];
  const View = VIEWS[route.key];

  // hướng trượt: đi xuống menu thì nội dung đi lên từ dưới, và ngược lại
  const [move, setMove] = useState({ index, from: 14 });
  if (move.index !== index)
    setMove({ index, from: index > move.index ? 14 : -14 });

  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [menu, setMenu] = useState(false);
  // thanh thông báo mở sẵn; trên màn hình nhỏ nó che nội dung nên đóng sẵn
  const [panel, setPanel] = useState(() => window.matchMedia(DESKTOP).matches);
  useLiveBookings();
  const unread = useNotifications().filter((n) => !n.readAt).length;

  useEffect(() => {
    const media = window.matchMedia(DESKTOP);
    const sync = () => {
      setPanel(media.matches);
      setMenu(false);
    };
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  const toggleSidebar = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(SIDEBAR_KEY, next ? "collapsed" : "open");
    } catch {}
  };

  return (
    <div className="flex h-dvh overflow-hidden">
      {menu && (
        <div
          className="fixed inset-0 z-30 bg-ink/40 lg:hidden"
          onClick={() => setMenu(false)}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 transition-[transform,visibility] duration-200 lg:visible lg:static lg:translate-x-0",
          menu ? "visible translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <Sidebar
          active={route.key}
          collapsed={collapsed && !menu}
          onNavigate={() => setMenu(false)}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center justify-between px-3 lg:px-5">
          <button
            type="button"
            aria-label="Mở menu"
            className={cn(BAR_BUTTON, "grid lg:hidden")}
            onClick={() => setMenu(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
            aria-expanded={!collapsed}
            className={cn(BAR_BUTTON, "hidden lg:grid")}
            onClick={toggleSidebar}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-5 w-5" />
            ) : (
              <PanelLeftClose className="h-5 w-5" />
            )}
          </button>
          <button
            type="button"
            aria-label={panel ? "Ẩn thông báo" : "Hiện thông báo"}
            aria-expanded={panel}
            className={cn(BAR_BUTTON, "grid", panel && "bg-wall text-ink")}
            onClick={() => setPanel((p) => !p)}
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 bg-shu" />
            )}
          </button>
        </div>

        {/* key: mỗi mục có vùng cuộn mới, mục cũ được unmount và dọn sạch */}
        <main
          key={route.key}
          className="scroll-quiet min-h-0 flex-1 overflow-y-auto"
        >
          <div className="cq mx-auto max-w-[1160px] px-5 pb-16 pt-3 lg:px-8">
            <div
              className="view-enter"
              style={
                {
                  "--tile": route.tile,
                  "--from": `${move.from}px`,
                } as CSSProperties
              }
            >
              <Suspense fallback={<LoadingSpinner />}>
                <View />
              </Suspense>
            </div>
          </div>
        </main>
      </div>

      {panel && (
        <aside className="fixed inset-y-0 right-0 z-30 shadow-2xl lg:static lg:shadow-none">
          <NotificationPanel onClose={() => setPanel(false)} />
        </aside>
      )}
    </div>
  );
}
