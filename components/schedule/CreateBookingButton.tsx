"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { isValidPhoneNumber } from "react-phone-number-input";
import { format } from "date-fns";
import { User, Clock, Scissors, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import * as z from "zod";

import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "../ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";
import { PhoneInput } from "../booking/PhoneInput";
import availabilityApi from "@/api/availabilityApi";
import bookingApi from "@/api/bookingApi";
import { AvailabilityResponse } from "@/lib/types";
import { cn } from "@/lib/utils";
import Chip from "../shared/Chip";
import LoadingSpinner from "../shared/LoadingSpinner";
import { useFormMutation } from "@/hooks/useFormMutation";
import { useServices } from "@/hooks/queries";

const createBookingSchema = z.object({
  customerName: z.string().min(1, "Vui lòng nhập họ tên"),
  phone: z.string().refine(isValidPhoneNumber, {
    message: "Vui lòng nhập đúng số điện thoại",
  }),
  date: z.string().min(1, "Vui lòng chọn ngày"),
  slot: z.string().min(1, "Vui lòng chọn giờ"),
  staffId: z.number({ error: "Vui lòng chọn nhân viên" }),
  serviceIds: z.array(z.number()).min(1, "Vui lòng chọn ít nhất 1 dịch vụ"),
});

type CreateBookingForm = z.infer<typeof createBookingSchema>;

const STEPS = ["Khách hàng", "Ngày & Giờ", "Dịch vụ"] as const;

export default function CreateBookingButton() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const form = useForm<CreateBookingForm>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      customerName: "",
      phone: "",
      date: "",
      slot: "",
      serviceIds: [],
    },
  });

  const selectedDate = form.watch("date");
  const selectedSlot = form.watch("slot");
  const selectedStaffId = form.watch("staffId");
  const selectedServiceIds = form.watch("serviceIds");

  const { data: availability } = useQuery<AvailabilityResponse>({
    queryKey: ["availability", selectedDate],
    queryFn: () =>
      availabilityApi.getAvailability(selectedDate).then((r) => r.data),
    enabled: !!selectedDate,
    staleTime: 0,
  });

  const { data: services = [] } = useServices();

  const handleClose = () => {
    setOpen(false);
    setStep(0);
    form.reset();
  };

  const handleNext = async () => {
    const fieldsPerStep: (keyof CreateBookingForm)[][] = [
      ["customerName", "phone"],
      ["date", "slot", "staffId"],
      ["serviceIds"],
    ];
    const valid = await form.trigger(fieldsPerStep[step]);
    if (valid) setStep((s) => s + 1);
  };

  const toggleService = (id: number) => {
    const current = form.getValues("serviceIds");
    form.setValue(
      "serviceIds",
      current.includes(id) ? current.filter((s) => s !== id) : [...current, id],
      { shouldValidate: true },
    );
  };

  const availableSlots =
    availability?.slots.filter((s) =>
      selectedStaffId ? s.availableStaffIds.includes(selectedStaffId) : true,
    ) ?? [];

  const { mutate, isPending } = useFormMutation({
    mutationFn: (data: CreateBookingForm) =>
      bookingApi.adminCreateBooking(data),
    invalidateKeys: [["bookings"]],
    onSuccess: () => {
      handleClose();
      toast.success("Đã thêm lịch hẹn thành công!");
    },
    onError: (msg) => {
      toast.error(msg);
    },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o && !isPending) handleClose();
        else if (o) setOpen(true);
      }}
    >
      <DialogTrigger asChild>
        <Button>Thêm lịch hẹn</Button>
      </DialogTrigger>

      <DialogContent aria-describedby={undefined} className="max-w-md">
        {/* Loading overlay */}
        {isPending && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-paper/70">
            <LoadingSpinner />
          </div>
        )}

        <DialogHeader>
          <DialogTitle>Thêm lịch hẹn</DialogTitle>
        </DialogHeader>

        {/* Step indicator */}
        <ol className="grid grid-cols-3 gap-[3px]">
          {STEPS.map((label, i) => (
            <li
              key={label}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-sm px-2.5 py-2 text-xs",
                i === step ? "bg-mustard font-bold text-ink" : i < step ? "bg-ink text-paper" : "bg-wall text-sub",
              )}
            >
              <span className="font-bold tabular-nums">{i + 1}</span>
              <span className="truncate">{label}</span>
            </li>
          ))}
        </ol>

        {/* Step 0: Thông tin khách */}
        {step === 0 && (
          <FieldGroup>
            <FieldSet>
              <Controller
                name="customerName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Họ tên khách hàng</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        {...field}
                        type="text"
                        placeholder="Nhập họ tên"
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
                      placeholder="Nhập số điện thoại"
                      defaultCountry="VN"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </FieldSet>
          </FieldGroup>
        )}

        {/* Step 1: Ngày, Giờ, Nhân viên */}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Ngày</FieldLabel>
              <input
                type="date"
                className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm"
                value={selectedDate}
                onChange={(e) => {
                  form.setValue("date", e.target.value, {
                    shouldValidate: true,
                  });
                  form.setValue("slot", "");
                  form.setValue("staffId", undefined as any);
                }}
              />
              {form.formState.errors.date && (
                <p className="text-xs text-shu-dark mt-1">
                  {form.formState.errors.date.message}
                </p>
              )}
            </Field>

            {availability && availability.staffs.length > 0 && (
              <Field>
                <FieldLabel>Nhân viên</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {availability.staffs.map((staff) => (
                    <Chip
                      key={staff.id}
                      selected={selectedStaffId === staff.id}
                      onClick={() => {
                        form.setValue("staffId", staff.id, {
                          shouldValidate: true,
                        });
                        form.setValue("slot", "");
                      }}
                    >
                      {staff.name}
                    </Chip>
                  ))}
                </div>
                {form.formState.errors.staffId && (
                  <p className="text-xs text-shu-dark mt-1">
                    {form.formState.errors.staffId.message}
                  </p>
                )}
              </Field>
            )}

            {selectedDate && (
              <Field>
                <FieldLabel>
                  Giờ{" "}
                  {selectedStaffId
                    ? `(${availableSlots.length} slot trống)`
                    : ""}
                </FieldLabel>
                {!availability ? (
                  <p className="text-sm text-sub">Đang tải...</p>
                ) : !availability.isWorkingDay ? (
                  <p className="text-sm text-shu-dark">
                    Ngày này không làm việc
                  </p>
                ) : availableSlots.length === 0 ? (
                  <p className="text-sm text-sub">
                    Không còn slot trống
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto">
                    {availableSlots.map((s) => (
                      <Chip
                        key={s.time}
                        selected={selectedSlot === s.time}
                        onClick={() =>
                          form.setValue("slot", s.time, {
                            shouldValidate: true,
                          })
                        }
                        className="px-1 tabular-nums"
                      >
                        {s.time}
                      </Chip>
                    ))}
                  </div>
                )}
                {form.formState.errors.slot && (
                  <p className="text-xs text-shu-dark mt-1">
                    {form.formState.errors.slot.message}
                  </p>
                )}
              </Field>
            )}
          </div>
        )}

        {/* Step 2: Dịch vụ */}
        {step === 2 && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-sub">Chọn ít nhất 1 dịch vụ</p>
            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
              {services.map((service) => {
                const selected = selectedServiceIds.includes(service.id);
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => toggleService(service.id)}
                    className={cn(
                      "flex items-center justify-between rounded-md border px-4 py-3 text-left transition-colors",
                      selected
                        ? "border-ink bg-ink text-paper"
                        : "border-line hover:border-ink",
                    )}
                  >
                    <span className="text-sm font-bold">{service.name}</span>
                    <span
                      className={cn(
                        "text-sm",
                        selected ? "text-paper" : "text-sub",
                      )}
                    >
                      {service.price.toLocaleString("vi-VN")}đ
                    </span>
                  </button>
                );
              })}
            </div>
            {form.formState.errors.serviceIds && (
              <p className="text-xs text-shu-dark">
                {form.formState.errors.serviceIds.message}
              </p>
            )}
          </div>
        )}

        {/* Summary (step 2) */}
        {step === 2 && selectedDate && selectedSlot && (
          <div className="space-y-1 rounded-md bg-wall p-3 text-sm">
            <div className="flex gap-2">
              <Clock className="w-4 h-4 mt-0.5 shrink-0" />
              <span>
                {selectedDate} lúc {selectedSlot}
              </span>
            </div>
            <div className="flex gap-2">
              <User className="w-4 h-4 mt-0.5 shrink-0" />
              <span>
                {availability?.staffs.find((s) => s.id === selectedStaffId)
                  ?.name ?? "—"}
              </span>
            </div>
            <div className="flex gap-2">
              <Scissors className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{selectedServiceIds.length} dịch vụ</span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          {step > 0 && (
            <Button
              variant="outline"
              onClick={() => setStep((s) => s - 1)}
              disabled={isPending}
              className="flex-1"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Quay lại
            </Button>
          )}
          {step < STEPS.length - 1 ? (
            <Button
              onClick={handleNext}
              disabled={isPending}
              className="flex-1"
            >
              Tiếp theo <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button
              disabled={isPending}
              onClick={form.handleSubmit((data) => mutate(data))}
              className="flex-1"
            >
              {isPending ? "Đang lưu..." : "Xác nhận"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
