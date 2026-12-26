"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { toast } from "sonner";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import businessHoursApi from "@/api/businessHoursApi";
import type { BusinessHours } from "@/lib/types";
import Section from "./Section";

const SLOT_OPTIONS = [30, 45, 60, 90, 120];

export default function BusinessHoursSection() {
  const queryClient = useQueryClient();

  const { data: bh, isLoading } = useQuery<BusinessHours>({
    queryKey: ["business-hours"],
    queryFn: () => businessHoursApi.getBusinessHours().then((r) => r.data),
  });

  const [form, setForm] = useState<{
    openTime: string;
    closeTime: string;
    slotDuration: number;
  } | null>(null);

  const current =
    form ??
    (bh
      ? {
          openTime: bh.openTime,
          closeTime: bh.closeTime,
          slotDuration: bh.slotDuration,
        }
      : null);

  const { mutate: save, isPending } = useMutation({
    mutationFn: () => businessHoursApi.updateBusinessHours(current!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["business-hours"] });
      setForm(null);
      toast.success("Đã cập nhật giờ làm việc.");
    },
    onError: () => {
      toast.error("Không thể cập nhật. Vui lòng thử lại.");
    },
  });

  if (isLoading || !current) return <LoadingSpinner size="sm" />;

  const isDirty =
    bh &&
    (current.openTime !== bh.openTime ||
      current.closeTime !== bh.closeTime ||
      current.slotDuration !== bh.slotDuration);

  return (
    <Section title="Giờ làm việc" hint="Giờ mở cửa và độ dài mỗi lượt hẹn.">
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(140px,1fr))]">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-sub">Giờ mở cửa</span>
          <Input
            type="time"
            value={current.openTime}
            onChange={(e) => setForm((f) => ({ ...(f ?? current), openTime: e.target.value }))}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-sub">Giờ đóng cửa</span>
          <Input
            type="time"
            value={current.closeTime}
            onChange={(e) => setForm((f) => ({ ...(f ?? current), closeTime: e.target.value }))}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-sub">Thời lượng slot</span>
          <select
            value={current.slotDuration}
            onChange={(e) => setForm((f) => ({ ...(f ?? current), slotDuration: Number(e.target.value) }))}
            className="h-10 rounded-md border border-line bg-surface px-3 text-sm"
          >
            {SLOT_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m} phút
              </option>
            ))}
          </select>
        </label>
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
