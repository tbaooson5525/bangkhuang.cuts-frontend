"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2, ChevronDown, Pencil } from "lucide-react";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import bookingApi from "@/api/bookingApi";
import type { Appointment, AppointmentStatus } from "@/lib/types";
import {
  ALLOWED_TRANSITIONS,
  STATUS_CONFIG,
} from "@/lib/constants/appointment";
import Chip from "@/components/shared/Chip";
import EmptyState from "@/components/shared/EmptyState";
import IconAction from "@/components/shared/IconAction";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const EditBookingDialog = dynamic(() => import("./EditBookingDialog"), {
  ssr: false,
});

const STATUS_FILTERS: { label: string; value?: AppointmentStatus }[] = [
  { label: "Tất cả" },
  { label: "Chờ xác nhận", value: "PENDING" },
  { label: "Đã xác nhận", value: "CONFIRMED" },
  { label: "Hoàn thành", value: "DONE" },
  { label: "Đã huỷ", value: "CANCELLED" },
];

function StatusBadge({ status }: { status: AppointmentStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "whitespace-nowrap rounded-sm px-2 py-0.5 text-xs",
        cfg.bgColor,
        cfg.textColor,
      )}
    >
      {cfg.label}
    </span>
  );
}

function StatusDropdown({
  appointment,
  onUpdate,
  isPending,
}: {
  appointment: Appointment;
  onUpdate: (id: number, status: AppointmentStatus) => void;
  isPending: boolean;
}) {
  const transitions = ALLOWED_TRANSITIONS[appointment.status];

  if (transitions.length === 0) {
    return <StatusBadge status={appointment.status} />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isPending}
        aria-label="Đổi trạng thái"
        className="flex items-center gap-1 disabled:opacity-50"
      >
        <StatusBadge status={appointment.status} />
        <ChevronDown className="h-3 w-3 text-sub" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {transitions.map((s) => (
          <DropdownMenuItem
            key={s}
            onSelect={() => onUpdate(appointment.id, s)}
          >
            <span className={cn("h-2 w-2", STATUS_CONFIG[s].dotColor)} />
            {STATUS_CONFIG[s].label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function BookingList() {
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<
    AppointmentStatus | undefined
  >();
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [deleting, setDeleting] = useState<Appointment | null>(null);

  const { data: appointments = [], isLoading } = useQuery<Appointment[]>({
    queryKey: activeFilter ? ["bookings", activeFilter] : ["bookings"],
    queryFn: () =>
      bookingApi
        .getAllBookings(activeFilter ? { status: activeFilter } : undefined)
        .then((r) => r.data),
  });

  const { mutate: updateStatus, isPending: isUpdating } = useMutation({
    mutationFn: ({ id, status }: { id: number; status: AppointmentStatus }) =>
      bookingApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      toast.success("Đã cập nhật trạng thái lịch hẹn.");
    },
    onError: () => {
      toast.error("Không thể cập nhật trạng thái. Vui lòng thử lại.");
    },
  });

  const { mutate: deleteBooking } = useMutation({
    mutationFn: (id: number) => bookingApi.deleteBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      setEditing(null);
      toast.success("Đã xoá lịch hẹn.");
    },
    onError: () => {
      toast.error("Không thể xoá lịch hẹn. Vui lòng thử lại.");
    },
  });

  return (
    <section className="mt-12 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight">Danh sách lịch hẹn</h2>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <Chip
              key={f.label}
              selected={activeFilter === f.value}
              onClick={() => setActiveFilter(f.value)}
              className="py-1 text-xs"
            >
              {f.label}
            </Chip>
          ))}
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : appointments.length === 0 ? (
        <EmptyState title="Không có lịch hẹn nào" />
      ) : (
        <div className="scroll-quiet overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-ink text-left">
                {[
                  "Khách hàng",
                  "Thời gian",
                  "Nhân viên",
                  "Dịch vụ",
                  "Trạng thái",
                ].map((h) => (
                  <th key={h} className="px-3 py-2 font-bold first:pl-0">
                    {h}
                  </th>
                ))}
                <th>
                  <span className="sr-only">Thao tác</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {appointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-surface">
                  <td className="py-3 pr-3">
                    <div className="font-bold">{apt.customerName}</div>
                    <div className="text-xs text-sub">{apt.phone}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <div className="font-num text-base tabular-nums">
                      {format(new Date(apt.appointmentStart), "HH:mm")}
                    </div>
                    <div className="text-xs text-sub">
                      {format(new Date(apt.appointmentStart), "dd/MM/yyyy")}
                    </div>
                  </td>
                  <td className="px-3 py-3">{apt.staff.name}</td>
                  <td className="px-3 py-3">
                    <div className="flex flex-col gap-0.5">
                      {apt.appointmentServices.map((as) => (
                        <span key={as.serviceId} className="text-xs text-sub">
                          {as.service.name}{" "}
                          <span className="font-bold text-ink">
                            {as.service.price.toLocaleString("vi-VN")}đ
                          </span>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <StatusDropdown
                      appointment={apt}
                      onUpdate={(id, status) => updateStatus({ id, status })}
                      isPending={isUpdating}
                    />
                  </td>
                  <td className="py-3">
                    <div className="flex justify-end">
                      <IconAction
                        aria-label="Sửa lịch hẹn"
                        title={
                          apt.status === "CANCELLED"
                            ? "Không thể sửa lịch đã huỷ"
                            : "Sửa lịch hẹn"
                        }
                        disabled={apt.status === "CANCELLED"}
                        onClick={() => setEditing(apt)}
                        className="disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <Pencil className="h-4 w-4" />
                      </IconAction>
                      <IconAction
                        aria-label="Xoá lịch hẹn"
                        tone="danger"
                        onClick={() => setDeleting(apt)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </IconAction>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <EditBookingDialog
          key={editing.id}
          booking={editing}
          onClose={() => setEditing(null)}
          onDelete={() => setDeleting(editing)}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Xoá lịch hẹn?"
        description={
          deleting
            ? `Lịch hẹn của "${deleting.customerName}" lúc ${format(new Date(deleting.appointmentStart), "HH:mm dd/MM/yyyy")} sẽ bị xoá. Hành động này không thể hoàn tác.`
            : undefined
        }
        confirmLabel="Xoá"
        onConfirm={() => {
          if (deleting) deleteBooking(deleting.id);
          setDeleting(null);
        }}
      />
    </section>
  );
}
