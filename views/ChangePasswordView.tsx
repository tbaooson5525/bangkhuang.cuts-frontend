"use client";
import authApi from "@/api/authApi";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useSignOut } from "@/hooks/useSignOut";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { LockKeyhole } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { getErrorMessage } from "@/lib/errors";
import * as z from "zod";

const resetPasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Vui lòng nhập mật khẩu cũ"),
    newPassword: z.string().min(10, "Mật khẩu mới tối thiểu 10 ký tự"),
    confirmNewPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmNewPassword"],
  });

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

export default function ChangePasswordView() {
  const form = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { oldPassword: "", newPassword: "", confirmNewPassword: "" },
  });

  const { mutate: signOut } = useSignOut();

  const {
    mutate: changePassword,
    isPending,
    error,
  } = useMutation({
    mutationFn: (data: ResetPasswordForm) =>
      authApi.changePassword({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      }),
    onSuccess: () => signOut(),
  });

  const errorMessage = isAxiosError(error) ? getErrorMessage(error) : null;

  const fields: {
    name: keyof ResetPasswordForm;
    label: string;
    placeholder: string;
  }[] = [
    {
      name: "oldPassword",
      label: "Mật khẩu cũ",
      placeholder: "Nhập mật khẩu cũ",
    },
    {
      name: "newPassword",
      label: "Mật khẩu mới",
      placeholder: "Nhập mật khẩu mới",
    },
    {
      name: "confirmNewPassword",
      label: "Xác nhận mật khẩu mới",
      placeholder: "Nhập lại mật khẩu mới",
    },
  ];

  return (
    <>
      <PageHeader title="Đổi mật khẩu" />
      <form
        noValidate
        className="max-w-sm"
        onSubmit={form.handleSubmit((data) => changePassword(data))}
      >
        <FieldGroup>
          <FieldSet>
            {fields.map(({ name, label, placeholder }) => (
              <Controller
                key={name}
                name={name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={name}>{label}</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        {...field}
                        id={field.name}
                        type="password"
                        aria-invalid={fieldState.invalid}
                        placeholder={placeholder}
                      />
                      <InputGroupAddon>
                        <LockKeyhole />
                      </InputGroupAddon>
                    </InputGroup>

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            ))}

            {/* Server error */}
            {errorMessage && (
              <p className="text-shu-dark text-sm">{errorMessage}</p>
            )}
          </FieldSet>

          <Button type="submit" disabled={isPending}>
            {isPending ? "Đang lưu..." : "Xác nhận"}
          </Button>
          <p className="text-sm text-sub">
            Đổi xong là tự động đăng xuất ra ngoài và đăng nhập lại bạn nhé.
          </p>
        </FieldGroup>
      </form>
    </>
  );
}
