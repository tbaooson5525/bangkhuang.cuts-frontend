"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, parseISO, startOfToday } from "date-fns";
import { vi } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import businessHoursApi from "@/api/businessHoursApi";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { DayOff, WorkingDay } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MonthPicker } from "./MonthPicker";

type Props = {
  value: string; // "yyyy-MM-dd" hoặc ""
  onChange: (value: string) => void;
  /** Ngày luôn được phép chọn (ngày hiện tại của lịch đang sửa) */
  keepDate?: string;
  invalid?: boolean;
};

export default function DatePicker({
  value,
  onChange,
  keepDate,
  invalid,
}: Props) {
  const [open, setOpen] = useState(false);

  // dùng chung queryKey với trang Cài đặt
  const { data: workingDays } = useQuery<WorkingDay[]>({
    queryKey: ["working-days"],
    queryFn: () => businessHoursApi.getWorkingDays().then((r) => r.data),
  });
  const { data: daysOff } = useQuery<DayOff[]>({
    queryKey: ["days-off"],
    queryFn: () => businessHoursApi.getDaysOff().then((r) => r.data),
  });

  const selected = value ? parseISO(value) : undefined;

  const isDisabled = (date: Date) => {
    const key = format(date, "yyyy-MM-dd");
    if (key === keepDate) return false;
    return (
      date < startOfToday() ||
      (!!workingDays &&
        !workingDays.some((d) => d.dayOfWeek === date.getDay())) ||
      // BE trả "2027-02-06T00:00:00.000Z" nên chỉ so phần ngày
      !!daysOff?.some((d) => d.date.slice(0, 10) === key)
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-invalid={invalid}
          className={cn(
            "flex h-10 w-full items-center gap-2 rounded-md border border-line bg-surface px-3 text-left text-sm hover:border-ink data-[invalid=true]:border-shu",
            !selected && "text-sub",
          )}
        >
          <CalendarIcon className="h-4 w-4 shrink-0" />
          <span className="first-letter:uppercase">
            {selected
              ? format(selected, "EEEE, dd/MM/yyyy", { locale: vi })
              : "Chọn ngày"}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[17rem] bg-surface p-3">
        <MonthPicker
          selectedDate={selected}
          isDisabled={isDisabled}
          onDateSelect={(date) => {
            onChange(format(date, "yyyy-MM-dd"));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
