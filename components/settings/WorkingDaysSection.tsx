"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { toast } from "sonner";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import businessHoursApi from "@/api/businessHoursApi";
import type { WorkingDay } from "@/lib/types";
import { cn } from "@/lib/utils";
import Section from "./Section";

const DAY_LABELS: Record<number, string> = {
  0: "CN",
  1: "T2",
  2: "T3",
  3: "T4",
  4: "T5",
  5: "T6",
  6: "T7",
};

export default function WorkingDaysSection() {
  const queryClient = useQueryClient();

  const { data: workingDays = [], isLoading } = useQuery<WorkingDay[]>({
    queryKey: ["working-days"],
    queryFn: () => businessHoursApi.getWorkingDays().then((r) => r.data),
  });

  const [localDays, setLocalDays] = useState<number[] | null>(null);
  const currentDays = localDays ?? workingDays.map((d) => d.dayOfWeek);

  const { mutate: save, isPending } = useMutation({
    mutationFn: () =>
      businessHoursApi.setWorkingDays({ dayOfWeek: currentDays }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["working-days"] });
      setLocalDays(null);
      toast.success("Đã cập nhật ngày làm việc.");
    },
    onError: () => {
      toast.error("Không thể cập nhật. Vui lòng thử lại.");
    },
  });

  const toggleDay = (day: number) => {
    setLocalDays((prev) => {
      const base = prev ?? workingDays.map((d) => d.dayOfWeek);
      return base.includes(day)
        ? base.filter((d) => d !== day)
        : [...base, day];
    });
  };

  const isDirty =
    localDays !== null &&
    JSON.stringify([...localDays].sort()) !==
      JSON.stringify([...workingDays.map((d) => d.dayOfWeek)].sort());

  if (isLoading) return <LoadingSpinner size="sm" />;

  return (
    <Section title="Ngày làm việc" hint="Chạm để bật hoặc tắt từng ngày.">
      <div className="grid max-w-md grid-cols-7 gap-[3px]">
        {[1, 2, 3, 4, 5, 6, 0].map((day) => {
          const isActive = currentDays.includes(day);
          return (
            <button
              key={day}
              type="button"
              aria-pressed={isActive}
              onClick={() => toggleDay(day)}
              className={cn(
                "aspect-square rounded-sm text-sm font-bold transition-colors",
                isActive ? "bg-moss text-paper" : "bg-wall text-sub hover:text-ink",
              )}
            >
              {DAY_LABELS[day]}
            </button>
          );
        })}
      </div>

      {isDirty && (
        <div className="mt-4 flex justify-end">
          <Button onClick={() => save()} disabled={isPending}>
            <Save className="w-4 h-4" />
            {isPending ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      )}
    </Section>
  );
}
