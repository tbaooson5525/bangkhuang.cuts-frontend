"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import authApi from "@/api/authApi";
import Image from "next/image";
import { getErrorMessage } from "@/lib/errors";

const loginSchema = z.object({
  email: z.string().min(1, "Vui lòng nhập email"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const {
    mutate: login,
    isPending,
    error,
  } = useMutation({
    mutationFn: (data: LoginForm) => authApi.login(data),
    onSuccess: () => router.push("/admin/dashboard"),
  });

  const errorMessage = isAxiosError(error) ? getErrorMessage(error) : null;

  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <div className="view-enter w-full max-w-[320px]">
        <div className="flex flex-col items-center justify-center">
          <Image
            width={72}
            height={72}
            src="/images/mark.webp"
            alt=""
            priority
          />
          <Image
            width={220}
            height={64}
            src="/images/name.png"
            alt="Tiệm cắt tóc Bâng Khuâng"
            priority
            className="mb-10 mt-5 h-auto w-[220px]"
          />
        </div>

        <form noValidate onSubmit={form.handleSubmit((data) => login(data))}>
          <FieldGroup>
            <FieldSet>
              <FieldGroup>
                {/* Email */}
                <Controller
                  name="email"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>
                        Tên tài khoản
                      </FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        placeholder="Nhập tài khoản"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Password */}
                <Controller
                  name="password"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Mật khẩu</FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        type="password"
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* Server error */}
                {errorMessage && (
                  <p className="text-sm text-shu-dark">{errorMessage}</p>
                )}
              </FieldGroup>
            </FieldSet>

            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? "Đang đăng nhập..." : "Đăng nhập"}
            </Button>
          </FieldGroup>
        </form>
      </div>
    </main>
  );
}
