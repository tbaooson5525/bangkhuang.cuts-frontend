import { useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface MonthPickerProps {
  selectedDate?: Date;
  onDateSelect: (date: Date) => void;
  isDisabled?: (date: Date) => boolean;
}

const ARROW =
  "grid h-8 w-8 place-items-center rounded-md text-sub hover:bg-wall hover:text-ink";

export function MonthPicker({
  selectedDate,
  onDateSelect,
  isDisabled,
}: MonthPickerProps) {
  const [currentMonth, setCurrentMonth] = useState(() =>
    startOfMonth(selectedDate ?? new Date()),
  );

  // Ngày được chọn đổi từ bên ngoài (nút "Hôm nay", danh sách "Sắp tới")
  // thì tháng đang hiển thị phải đi theo
  const selectedTime = selectedDate?.getTime();
  const [syncedTime, setSyncedTime] = useState(selectedTime);
  if (selectedTime !== syncedTime) {
    setSyncedTime(selectedTime);
    if (selectedDate) setCurrentMonth(startOfMonth(selectedDate));
  }

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(currentMonth)),
    end: endOfWeek(endOfMonth(currentMonth)),
  });

  return (
    <div className="w-full max-w-[280px]">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold tracking-tight">
          {format(currentMonth, "'Tháng' M, yyyy")}
        </h2>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Tháng trước"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className={ARROW}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Tháng sau"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className={ARROW}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="mb-1 grid grid-cols-7 gap-[3px] text-center text-xs text-sub">
        {["CN", "T2", "T3", "T4", "T5", "T6", "T7"].map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-[3px]">
        {days.map((day) => {
          const selected = !!selectedDate && isSameDay(day, selectedDate);
          return (
            <button
              type="button"
              key={day.toString()}
              onClick={() => onDateSelect(day)}
              disabled={isDisabled?.(day)}
              aria-pressed={selected}
              className={cn(
                "aspect-square rounded-sm text-sm tabular-nums transition-colors",
                !isSameMonth(day, currentMonth) && "text-sub/45",
                isToday(day) && "text-shu",
                selected ? "bg-mustard text-ink" : "hover:bg-wall",
                "disabled:cursor-not-allowed disabled:text-sub/35 disabled:line-through disabled:hover:bg-transparent",
              )}
            >
              <time dateTime={format(day, "yyyy-MM-dd")}>
                {format(day, "d")}
              </time>
            </button>
          );
        })}
      </div>
    </div>
  );
}
