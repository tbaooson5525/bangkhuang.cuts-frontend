import { useEffect, useRef, useState } from "react";
import { format, isSameDay } from "date-fns";
import { vi } from "date-fns/locale";
import type { Appointment, AppointmentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DayViewProps {
  selectedDate: Date;
  appointments: Appointment[];
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 72;

const TONE: Record<AppointmentStatus, string> = {
  PENDING: "bg-yellow-50 border-yellow-500 text-yellow-700",
  CONFIRMED: "bg-blue-50 border-blue-500 text-blue-700",
  DONE: "bg-green-50 border-green-500 text-green-700",
  CANCELLED: "bg-red-50 border-red-500 text-red-700 opacity-60",
};

const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes();

/** Xếp các lịch trùng giờ (mỗi lịch cao 60 phút) thành cột cạnh nhau. */
function layout(list: Appointment[]) {
  const sorted = [...list].sort(
    (a, b) => Date.parse(a.appointmentStart) - Date.parse(b.appointmentStart),
  );
  const placed: {
    apt: Appointment;
    start: number;
    lane: number;
    lanes: number;
  }[] = [];
  let group: typeof placed = [];
  let ends: number[] = [];
  const close = () => {
    group.forEach((item) => (item.lanes = ends.length));
    group = [];
    ends = [];
  };
  for (const apt of sorted) {
    const start = minutesOf(new Date(apt.appointmentStart));
    if (group.length && start >= Math.max(...ends)) close();
    let lane = ends.findIndex((end) => end <= start);
    if (lane === -1) lane = ends.length;
    ends[lane] = start + 60;
    const item = { apt, start, lane, lanes: 1 };
    group.push(item);
    placed.push(item);
  }
  close();
  return placed;
}

export function DayView({ selectedDate, appointments }: DayViewProps) {
  const [currentTime] = useState(new Date());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 9 * HOUR_HEIGHT;
  }, []);

  const dayAppointments = appointments.filter((apt) =>
    isSameDay(new Date(apt.appointmentStart), selectedDate),
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4">
        <h2 className="text-lg font-bold tracking-tight first-letter:uppercase">
          {format(selectedDate, "EEEE, d MMMM yyyy", { locale: vi })}
        </h2>
        <span className="text-sm text-sub">
          {dayAppointments.length} lịch hẹn
        </span>
      </div>

      <div
        className="scroll-quiet relative flex-1 overflow-y-auto"
        ref={scrollRef}
      >
        <div className="relative" style={{ height: 24 * HOUR_HEIGHT }}>
          {HOURS.map((hour) => (
            <div
              key={hour}
              className="absolute inset-x-0 border-t border-line/60"
              style={{ top: hour * HOUR_HEIGHT }}
            >
              <span className="block w-14 pt-1 text-right text-xs tabular-nums text-sub">
                {hour}:00
              </span>
            </div>
          ))}

          {isSameDay(currentTime, selectedDate) && (
            <div
              className="pointer-events-none absolute left-16 right-0 z-10 border-t border-shu"
              style={{ top: minutesOf(currentTime) * (HOUR_HEIGHT / 60) }}
            >
              <span className="absolute -left-1 -top-1 h-2 w-2 bg-shu" />
            </div>
          )}

          <div className="absolute inset-y-0 left-16 right-3">
            {layout(dayAppointments).map(({ apt, start, lane, lanes }) => (
              <div
                key={apt.id}
                title={[
                  apt.customerName,
                  apt.phone,
                  apt.staff.name,
                  apt.comment,
                ]
                  .filter(Boolean)
                  .join("\n")}
                className={cn(
                  "absolute overflow-hidden rounded-sm border-l-[3px] px-2 py-1 text-xs hover:z-20",
                  TONE[apt.status],
                )}
                style={{
                  top: start * (HOUR_HEIGHT / 60) + 1,
                  height: HOUR_HEIGHT - 3,
                  left: `${(lane / lanes) * 100}%`,
                  width: `calc(${100 / lanes}% - 3px)`,
                }}
              >
                <div className="truncate font-bold">
                  {format(new Date(apt.appointmentStart), "HH:mm")}{" "}
                  {apt.customerName}
                </div>
                <div className="truncate">
                  {apt.staff.name}, {apt.phone}
                </div>
                {apt.comment && (
                  <div className="truncate opacity-80">{apt.comment}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
