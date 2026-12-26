"use client";

import dynamic from "next/dynamic";
import BookingList from "@/components/schedule/BookingList";
import Calendar from "@/components/schedule/Calendar";
import PageHeader from "@/components/shared/PageHeader";
import { STATUS_CONFIG } from "@/lib/constants/appointment";
import { APPOINTMENT_STATUS } from "@/lib/types";

// kéo theo thư viện số điện thoại khá nặng nên tải riêng
const CreateBookingButton = dynamic(
  () => import("@/components/schedule/CreateBookingButton"),
  {
    ssr: false,
    loading: () => (
      <button
        disabled
        className="h-10 rounded-md bg-ink px-4 text-sm font-bold text-paper opacity-60"
      >
        Đang tải…
      </button>
    ),
  },
);

export default function ScheduleView() {
  return (
    <>
      <PageHeader title="Lịch hẹn">
        <CreateBookingButton />
      </PageHeader>

      <ul className="-mt-4 mb-5 flex flex-wrap gap-x-5 gap-y-2">
        {(["PENDING", "CONFIRMED"] as const).map((status) => (
          <li key={status} className="flex items-center gap-2 text-xs text-sub">
            <span className={`h-2.5 w-2.5 ${STATUS_CONFIG[status].dotColor}`} />
            {STATUS_CONFIG[status].label}
          </li>
        ))}
      </ul>

      <Calendar />
      <BookingList />
    </>
  );
}
