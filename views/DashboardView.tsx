"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { format, isThisMonth, isToday } from "date-fns";
import { vi } from "date-fns/locale";
import AdminLink from "@/components/shell/AdminLink";
import type { ViewKey } from "@/components/shell/routes";
import Block from "@/components/shared/Block";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import PageHeader from "@/components/shared/PageHeader";
import {
  useBookings,
  useServices,
  useStaffs,
  useThemes,
} from "@/hooks/queries";
import { STATUS_CONFIG } from "@/lib/constants/appointment";
import { cn } from "@/lib/utils";

const SalesChart = dynamic(
  () => import("@/components/dashboard/SalesChart").then((m) => m.SalesChart),
  { ssr: false, loading: () => <LoadingSpinner /> },
);

const money = (n: number) => n.toLocaleString("vi-VN") + "đ";

const SeeAll = ({ view }: { view: ViewKey }) => (
  <AdminLink
    view={view}
    className="text-sm text-sub underline-offset-4 hover:text-ink hover:underline"
  >
    Xem tất cả
  </AdminLink>
);

export default function DashboardView() {
  const options = { staleTime: 2 * 60 * 1000 };
  const { data: bookings = [], isLoading: l1 } = useBookings(options);
  const { data: staffs = [], isLoading: l2 } = useStaffs(options);
  const { data: services = [], isLoading: l3 } = useServices(options);
  const { data: themes = [], isLoading: l4 } = useThemes(options);

  if (l1 || l2 || l3 || l4) return <LoadingSpinner />;

  const today = bookings.filter((b) => isToday(new Date(b.appointmentStart)));
  const todayDone = today.filter((b) => b.status === "DONE").length;
  const progress = today.length
    ? Math.round((todayDone / today.length) * 100)
    : 0;
  const monthDone = bookings.filter(
    (b) => b.status === "DONE" && isThisMonth(new Date(b.appointmentStart)),
  );
  const revenue = monthDone.reduce(
    (sum, b) =>
      sum + b.appointmentServices.reduce((s, x) => s + x.service.price, 0),
    0,
  );
  const images = themes.flatMap((t) => t.images);
  const stats: [string, number, string][] = [
    ["Lịch hẹn hôm nay", today.length, "bg-ink text-paper"],
    [
      "Chờ xác nhận",
      bookings.filter((b) => b.status === "PENDING").length,
      "bg-mustard text-ink",
    ],
    [
      "Đã hoàn thành (tất cả)",
      bookings.filter((b) => b.status === "DONE").length,
      "bg-moss text-surface",
    ],
    [
      "Nhân viên đang làm",
      staffs.filter((s) => s.isActive).length,
      "bg-taupe text-surface",
    ],
  ];

  return (
    <>
      <PageHeader
        title={format(new Date(), "EEEE, dd MMMM yyyy", { locale: vi })}
      />

      {/* Số liệu xếp như những viên gạch trên tường */}
      <dl className="mosaic">
        <div className="mosaic-main flex min-h-44 flex-col justify-between bg-shu p-5 text-surface">
          <dt className="text-sm font-bold">Doanh thu tháng</dt>
          <dd>
            <span className="block whitespace-nowrap font-num text-[clamp(1.75rem,4.5cqi,3.5rem)] leading-none tabular-nums">
              {money(revenue)}
            </span>
            <span className="mt-2 block text-sm">
              {monthDone.length} lịch, trung bình{" "}
              {money(
                monthDone.length ? Math.round(revenue / monthDone.length) : 0,
              )}
            </span>
          </dd>
        </div>
        {stats.map(([label, value, tone]) => (
          <div
            key={label}
            className={cn(
              "flex min-h-[6.5rem] flex-col justify-between gap-2 p-4",
              tone,
            )}
          >
            <dt className="text-sm font-bold">{label}</dt>
            <dd className="font-num text-4xl leading-none tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="split-wide mt-12">
        <Block title="Lịch hôm nay" action={<SeeAll view="schedule" />}>
          <p className="mb-2 text-sm text-sub">
            {todayDone}/{today.length} đã hoàn thành ({progress}%)
          </p>
          <div className="mb-2 h-1 bg-line">
            <div className="h-full bg-moss" style={{ width: `${progress}%` }} />
          </div>
          {today.length === 0 ? (
            <p className="py-8 text-sm text-sub">Không có lịch hẹn hôm nay</p>
          ) : (
            <ul className="scroll-quiet max-h-[320px] divide-y divide-line overflow-y-auto">
              {today.map((b) => (
                <li
                  key={b.id}
                  className={cn(
                    "flex items-center gap-4 py-3 pr-2",
                    b.status === "CANCELLED" && "opacity-45",
                  )}
                >
                  <time className="w-14 shrink-0 font-num text-lg tabular-nums">
                    {format(new Date(b.appointmentStart), "HH:mm")}
                  </time>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">
                      {b.customerName}
                    </p>
                    <p className="truncate text-xs text-sub">
                      {[b.appointmentServices[0]?.service.name, b.staff.name]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-sm px-2 py-0.5 text-xs",
                      STATUS_CONFIG[b.status].bgColor,
                      STATUS_CONFIG[b.status].textColor,
                    )}
                  >
                    {STATUS_CONFIG[b.status].label}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Block>
        <Block title="Số lịch hẹn">
          <div className="h-[370px]">
            <SalesChart data={bookings} />
          </div>
        </Block>
      </div>

      <div className="split mt-12">
        <Block title="Bảng giá" action={<SeeAll view="services" />}>
          {services.length === 0 && (
            <p className="text-sm text-sub">Chưa có dịch vụ nào</p>
          )}
          <ul className="scroll-quiet max-h-[260px] divide-y divide-line overflow-y-auto">
            {services.map((s) => (
              <li
                key={s.id}
                className={cn(
                  "flex items-baseline justify-between gap-3 py-2.5 pr-2 text-sm",
                  !s.isActive && "text-sub line-through",
                )}
              >
                <span>{s.name}</span>
                <span className="shrink-0 font-num text-base tabular-nums">
                  {money(s.price)}
                </span>
              </li>
            ))}
          </ul>
        </Block>
        <Block title="Thư viện ảnh" action={<SeeAll view="gallery" />}>
          <p className="mb-3 text-sm text-sub">
            {images.length} ảnh trong {themes.length} tag
          </p>
          <div className="grid grid-cols-4 gap-2">
            {images.slice(0, 8).map((i) => (
              <div
                key={i.id}
                className="bg-surface p-1 pb-3 shadow-[0_1px_2px_rgb(37_39_38/0.14)]"
              >
                <div className="relative aspect-square">
                  <Image
                    src={i.thumbnailUrl}
                    alt=""
                    fill
                    sizes="130px"
                    className="object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </Block>
      </div>
    </>
  );
}
