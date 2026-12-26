"use client";

import Image from "next/image";
import {
  CalendarDays,
  HandPlatter,
  Home,
  Images,
  KeyRound,
  LogOut,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useSignOut } from "@/hooks/useSignOut";
import { cn } from "@/lib/utils";
import AdminLink from "./AdminLink";
import { ROUTES, type ViewKey } from "./routes";

const ICONS: Record<ViewKey, LucideIcon> = {
  dashboard: Home,
  schedule: CalendarDays,
  services: HandPlatter,
  staffs: Users,
  gallery: Images,
  settings: Settings,
  "change-password": KeyRound,
};

const ITEM =
  "group flex h-11 w-full items-center gap-3 overflow-hidden whitespace-nowrap rounded-md px-1 text-sm";
const TILE =
  "grid h-9 w-9 shrink-0 place-items-center rounded-sm transition-colors";

export default function Sidebar({
  active,
  collapsed,
  onNavigate,
}: {
  active: ViewKey;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const { mutate: signOut } = useSignOut();

  const item = (key: ViewKey) => {
    const route = ROUTES.find((r) => r.key === key)!;
    const Icon = ICONS[key];
    const current = key === active;
    return (
      <AdminLink
        key={key}
        view={key}
        onClick={onNavigate}
        title={collapsed ? route.label : undefined}
        aria-label={route.label}
        aria-current={current ? "page" : undefined}
        className={cn(
          ITEM,
          current ? "font-bold text-ink" : "text-sub hover:text-ink",
        )}
      >
        <span
          className={cn(TILE, current ? "text-paper" : "group-hover:bg-paper")}
          style={current ? { background: route.tile } : undefined}
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
        {!collapsed && <span>{route.label}</span>}
      </AdminLink>
    );
  };

  return (
    <div
      className={cn(
        "flex h-full flex-col bg-wall px-3 pb-4 transition-[width] duration-200",
        collapsed ? "w-[68px]" : "w-[228px]",
      )}
    >
      <AdminLink
        view="dashboard"
        onClick={onNavigate}
        aria-label="Về trang tổng quan"
        className="flex h-24 shrink-0 items-center px-1"
      >
        {collapsed ? (
          <Image
            src="/images/mark.webp"
            alt=""
            width={36}
            height={36}
            priority
          />
        ) : (
          <Image
            src="/images/wordmark.png"
            alt="bangkhuang.cuts"
            width={156}
            height={26}
            priority
            className="h-auto w-[156px]"
          />
        )}
      </AdminLink>

      <nav
        aria-label="Menu chính"
        className="flex min-h-0 flex-1 flex-col gap-[3px] overflow-y-auto overflow-x-hidden"
      >
        {ROUTES.filter((r) => r.key !== "change-password").map((r) =>
          item(r.key),
        )}
      </nav>

      <div className="flex flex-col gap-[3px] border-t border-line pt-3">
        {item("change-password")}
        <button
          type="button"
          onClick={() => signOut()}
          title={collapsed ? "Đăng xuất" : undefined}
          aria-label="Đăng xuất"
          className={cn(ITEM, "text-sub hover:text-shu-dark")}
        >
          <span className={cn(TILE, "group-hover:bg-paper")}>
            <LogOut className="h-[18px] w-[18px]" />
          </span>
          {!collapsed && <span>Đăng xuất</span>}
        </button>
        {!collapsed && (
          <p className="px-2 pt-3 text-xs text-sub">「Bâng Khuâng」。</p>
        )}
      </div>
    </div>
  );
}
