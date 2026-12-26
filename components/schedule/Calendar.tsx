"use client";

import { useState } from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useBookings } from "@/hooks/queries";
import { STATUS_CONFIG } from "@/lib/constants/appointment";
import { cn } from "@/lib/utils";
import { DayView } from "./DayView";
import { MonthPicker } from "./MonthPicker";

export default function Calendar() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { data: bookings = [], isLoading } = useBookings();
  const appointments = bookings.filter(
    (apt) => apt.status === "PENDING" || apt.status === "CONFIRMED",
  );
  const upcomingAppointments = appointments
    .filter((apt) => new Date(apt.appointmentStart) > new Date())
    .sort(
      (a, b) =>
        new Date(a.appointmentStart).getTime() -
        new Date(b.appointmentStart).getTime(),
    )
    .slice(0, 5);

  return (
    <div className="sched">
      <div className="flex min-w-0 flex-col gap-8">
        <MonthPicker
          selectedDate={selectedDate}
          onDateSelect={setSelectedDate}
        />

        <div>
          <div className="mb-2 flex items-center justify-between border-t border-line pt-3">
            <h3 className="text-sm font-bold">Sắp tới</h3>
            <button
              type="button"
              onClick={() => setSelectedDate(new Date())}
              className="rounded-md border border-line px-2.5 py-1 text-xs text-sub hover:border-ink hover:text-ink"
            >
              Hôm nay
            </button>
          </div>

          {isLoading ? (
            <LoadingSpinner size="sm" />
          ) : upcomingAppointments.length === 0 ? (
            <p className="py-4 text-xs text-sub">Không có lịch hẹn sắp tới</p>
          ) : (
            <ul className="divide-y divide-line">
              {upcomingAppointments.map((apt) => {
                const startDate = new Date(apt.appointmentStart);
                return (
                  <li key={apt.id}>
                    <button
                      type="button"
                      className="flex w-full gap-3 py-2.5 text-left hover:bg-wall"
                      onClick={() => setSelectedDate(startDate)}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "w-1 shrink-0",
                          STATUS_CONFIG[apt.status].dotColor,
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-bold first-letter:uppercase">
                          {format(startDate, "EEEEEE, d/M · HH:mm", {
                            locale: vi,
                          })}
                        </span>
                        <span className="block truncate text-sm">
                          {apt.customerName}
                        </span>
                        <span className="block truncate text-xs text-sub">
                          {apt.staff.name}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="h-[640px] min-w-0 overflow-hidden rounded-lg bg-surface">
        <DayView selectedDate={selectedDate} appointments={appointments} />
      </div>
    </div>
  );
}
