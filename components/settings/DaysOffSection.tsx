"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import IconAction from "@/components/shared/IconAction";
import { Button } from "@/components/ui/button";
import businessHoursApi from "@/api/businessHoursApi";
import type { DayOff } from "@/lib/types";
import { Input } from "@/components/ui/input";
import Section from "./Section";

export default function DaysOffSection() {
  const queryClient = useQueryClient();
  const [newDate, setNewDate] = useState("");
  const [newReason, setNewReason] = useState("");
  const [confirmDeleteDate, setConfirmDeleteDate] = useState<string | null>(
    null,
  );

  const { data: daysOff = [], isLoading } = useQuery<DayOff[]>({
    queryKey: ["days-off"],
    queryFn: () => businessHoursApi.getDaysOff().then((r) => r.data),
  });

  const { mutate: addDayOff, isPending: isAdding } = useMutation({
    mutationFn: () =>
      businessHoursApi.createDayOff({
        date: newDate,
        reason: newReason || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["days-off"] });
      setNewDate("");
      setNewReason("");
      toast.success("Đã thêm ngày nghỉ.");
    },
    onError: () => {
      toast.error("Không thể thêm ngày nghỉ. Vui lòng thử lại.");
    },
  });

  const { mutate: removeDayOff } = useMutation({
    mutationFn: (date: string) => businessHoursApi.deleteDayOff(date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["days-off"] });
      toast.success("Đã xoá ngày nghỉ.");
    },
    onError: () => {
      toast.error("Không thể xoá ngày nghỉ. Vui lòng thử lại.");
    },
  });

  return (
    <Section
      title="Ngày nghỉ"
      hint="Khách không đặt được lịch vào những ngày này."
    >
      <div className="mb-4 flex flex-wrap gap-2">
        <Input
          type="date"
          aria-label="Ngày nghỉ"
          value={newDate}
          onChange={(e) => setNewDate(e.target.value)}
          className="w-auto"
        />
        <Input
          type="text"
          aria-label="Lý do"
          placeholder="Lý do (không bắt buộc)"
          value={newReason}
          onChange={(e) => setNewReason(e.target.value)}
          className="w-auto min-w-[180px] flex-1"
        />
        <Button onClick={() => addDayOff()} disabled={!newDate || isAdding}>
          <Plus className="w-4 h-4" />
          Thêm
        </Button>
      </div>

      {isLoading ? (
        <LoadingSpinner size="sm" />
      ) : daysOff.length === 0 ? (
        <p className="py-4 text-sm text-sub">Chưa có ngày nghỉ nào</p>
      ) : (
        <ul className="divide-y divide-line">
          {[...daysOff]
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((d) => (
              <li
                key={d.date}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div>
                  <span className="text-sm font-bold">
                    {new Date(
                      d.date.slice(0, 10) + "T00:00:00",
                    ).toLocaleDateString("vi-VN", {
                      weekday: "short",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                  {d.reason && (
                    <span className="ml-3 text-sm text-sub">{d.reason}</span>
                  )}
                </div>
                <IconAction
                  aria-label="Xoá ngày nghỉ"
                  tone="danger"
                  onClick={() => setConfirmDeleteDate(d.date)}
                >
                  <Trash2 className="w-4 h-4" />
                </IconAction>
              </li>
            ))}
        </ul>
      )}

      <ConfirmDialog
        open={confirmDeleteDate !== null}
        onOpenChange={(o) => !o && setConfirmDeleteDate(null)}
        title="Xoá ngày nghỉ?"
        description="Ngày nghỉ này sẽ bị xoá. Hành động này không thể hoàn tác."
        confirmLabel="Xoá"
        onConfirm={() => {
          if (confirmDeleteDate) removeDayOff(confirmDeleteDate);
          setConfirmDeleteDate(null);
        }}
      />
    </Section>
  );
}
