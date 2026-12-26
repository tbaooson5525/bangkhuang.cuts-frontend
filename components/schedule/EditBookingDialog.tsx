"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2, User } from "lucide-react";
import { toast } from "sonner";

import bookingApi from "@/api/bookingApi";
import availabilityApi from "@/api/availabilityApi";
import { useServices } from "@/hooks/queries";
import { useFormMutation } from "@/hooks/useFormMutation";
import type {
  Appointment,
  AvailabilityResponse,
  UpdateBookingPayload,
} from "@/lib/types";
import { PhoneInput } from "../booking/PhoneInput";
import Chip from "../shared/Chip";
import LoadingSpinner from "../shared/LoadingSpinner";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";
import {
  createBookingSchema,
  type CreateBookingForm,
} from "./CreateBookingButton";
import DatePicker from "./DatePicker";

type Props = {
  booking: Appointment;
  onClose: () => void;
  onDelete: () => void;
};

const sameIds = (a: number[], b: number[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

export default function EditBookingDialog({
  booking,
  onClose,
  onDelete,
}: Props) {
  const start = new Date(booking.appointmentStart);
  const original: CreateBookingForm = {
    customerName: booking.customerName,
    phone: booking.phone,
    date: format(start, "yyyy-MM-dd"),
    slot: format(start, "HH:mm"),
    staffId: booking.staffId,
    serviceIds: booking.appointmentServices.map((s) => s.serviceId),
  };

  const form = useForm<CreateBookingForm>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: original,
  });
  const values = form.watch();
  const { errors } = form.formState;

  const { data: availability } = useQuery<AvailabilityResponse>({
    queryKey: ["availability", values.date],
    queryFn: () =>
      availabilityApi.getAvailability(values.date).then((r) => r.data),
    staleTime: 0,
  });
  const { data: services = [] } = useServices();

  // Thợ đang phụ trách vẫn phải hiện, kể cả khi đã bị tắt kích hoạt
  const staffs: { id: number; name: string }[] = [
    ...(availability?.staffs ?? []),
  ];
  if (!staffs.some((s) => s.id === booking.staffId)) {
    staffs.unshift({ id: booking.staffId, name: booking.staff.name });
  }

  // Giờ trống của thợ, cộng thêm chính giờ mà lịch này đang giữ
  const times = new Set(
    availability?.slots
      .filter((s) => s.availableStaffIds.includes(values.staffId))
      .map((s) => s.time),
  );
  if (values.date === original.date && values.staffId === original.staffId) {
    times.add(original.slot);
  }
  const slots = [...times].sort();

  // Dịch vụ đang bật + những dịch vụ lịch này đã chọn
  const options = [
    ...services.filter((s) => s.isActive || original.serviceIds.includes(s.id)),
    ...booking.appointmentServices
      .filter((a) => !services.some((s) => s.id === a.serviceId))
      .map((a) => a.service),
  ];

  const pick = (date: string, staffId: number) => {
    const isOriginal = date === original.date && staffId === original.staffId;
    form.setValue("date", date);
    form.setValue("staffId", staffId);
    form.setValue("slot", isOriginal ? original.slot : "");
    form.clearErrors(["date", "staffId", "slot"]);
  };

  const toggleService = (id: number) => {
    const current = values.serviceIds;
    form.setValue(
      "serviceIds",
      current.includes(id) ? current.filter((s) => s !== id) : [...current, id],
      { shouldValidate: true },
    );
  };

  // Chỉ gửi những gì thay đổi, để BE không kiểm tra lại phần giữ nguyên
  const changes = (data: CreateBookingForm): UpdateBookingPayload => ({
    ...(data.customerName !== original.customerName && {
      customerName: data.customerName,
    }),
    ...(data.phone !== original.phone && { phone: data.phone }),
    ...((data.date !== original.date || data.slot !== original.slot) && {
      date: data.date,
      slot: data.slot,
    }),
    ...(data.staffId !== original.staffId && { staffId: data.staffId }),
    ...(!sameIds(data.serviceIds, original.serviceIds) && {
      serviceIds: data.serviceIds,
    }),
  });
  const hasChanges = Object.keys(changes(values)).length > 0;

  const { mutate, isPending } = useFormMutation({
    mutationFn: (data: CreateBookingForm) =>
      bookingApi.updateBooking(booking.id, changes(data)),
    invalidateKeys: [["bookings"], ["availability"]],
    onSuccess: () => {
      onClose();
      toast.success("Đã cập nhật lịch hẹn.");
    },
    onError: (msg) => {
      toast.error(msg);
    },
  });

  return (
    <Dialog open onOpenChange={(o) => !o && !isPending && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-w-md">
        {isPending && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-paper/70">
            <LoadingSpinner />
          </div>
        )}

        <DialogHeader>
          <DialogTitle>Chỉnh sửa lịch hẹn</DialogTitle>
        </DialogHeader>

        <form
          noValidate
          onSubmit={form.handleSubmit((data) => mutate(data))}
          className="flex flex-col gap-4"
        >
          <FieldGroup className="gap-4">
            <Controller
              name="customerName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-name">Họ tên khách hàng</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      {...field}
                      id="edit-name"
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon>
                      <User className="w-4 h-4" />
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="phone"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Số điện thoại</FieldLabel>
                  <PhoneInput
                    {...field}
                    defaultCountry="VN"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Field>
              <FieldLabel>Ngày</FieldLabel>
              <DatePicker
                value={values.date}
                keepDate={original.date}
                invalid={!!errors.date}
                onChange={(date) => {
                  if (date !== values.date) pick(date, values.staffId);
                }}
              />
              {errors.date && <FieldError errors={[errors.date]} />}
            </Field>

            <Field>
              <FieldLabel>Nhân viên</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {staffs.map((staff) => (
                  <Chip
                    key={staff.id}
                    selected={values.staffId === staff.id}
                    onClick={() => {
                      if (staff.id !== values.staffId) {
                        pick(values.date, staff.id);
                      }
                    }}
                  >
                    {staff.name}
                  </Chip>
                ))}
              </div>
            </Field>

            <Field>
              <FieldLabel>Giờ</FieldLabel>
              {slots.length === 0 ? (
                <p className="text-sm text-sub">
                  {!availability
                    ? "Đang tải..."
                    : !availability.isWorkingDay
                      ? "Ngày này không làm việc"
                      : "Không còn slot trống"}
                </p>
              ) : (
                <div className="grid max-h-40 grid-cols-4 gap-2 overflow-y-auto">
                  {slots.map((time) => (
                    <Chip
                      key={time}
                      selected={values.slot === time}
                      onClick={() =>
                        form.setValue("slot", time, { shouldValidate: true })
                      }
                      className="px-1 tabular-nums"
                    >
                      {time}
                    </Chip>
                  ))}
                </div>
              )}
              {errors.slot && <FieldError errors={[errors.slot]} />}
            </Field>

            <Field>
              <FieldLabel>Dịch vụ</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {options.map((service) => (
                  <Chip
                    key={service.id}
                    selected={values.serviceIds.includes(service.id)}
                    onClick={() => toggleService(service.id)}
                  >
                    {service.name}
                    <span className="ml-2 text-xs opacity-70">
                      {service.price.toLocaleString("vi-VN")}đ
                    </span>
                  </Chip>
                ))}
              </div>
              {errors.serviceIds && (
                <p className="text-xs text-shu-dark">
                  {errors.serviceIds.message}
                </p>
              )}
            </Field>
          </FieldGroup>

          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onDelete}
              disabled={isPending}
              className="mr-auto px-2 text-shu-dark hover:bg-red-50 hover:text-shu-dark"
            >
              <Trash2 className="w-4 h-4" />
              Xoá lịch hẹn
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
            >
              Huỷ
            </Button>
            <Button type="submit" disabled={!hasChanges || isPending}>
              {isPending ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
