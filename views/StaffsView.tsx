"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import AppDrawer from "@/components/shared/AppDrawer";
import RowActions from "@/components/shared/RowActions";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import type { StaffFormValues } from "@/components/staffs/StaffForm";
const StaffForm = dynamic(() => import("@/components/staffs/StaffForm"), {
  ssr: false,
  loading: () => <LoadingSpinner />,
});
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useDrawer } from "@/hooks/useDrawer";
import { useFormMutation } from "@/hooks/useFormMutation";
import staffApi from "@/api/staffApi";
import { FALLBACK_IMAGE } from "@/lib/constants/images";
import type { Staff } from "@/lib/types";
import PageHeader from "@/components/shared/PageHeader";
import EmptyState from "@/components/shared/EmptyState";
import { cn } from "@/lib/utils";
import { useStaffs } from "@/hooks/queries";
import { getErrorMessage } from "@/lib/errors";

const MAX_DESC = 80;

function truncate(text: string | null | undefined): string {
  if (!text) return "—";
  return text.length > MAX_DESC ? text.slice(0, MAX_DESC) + "…" : text;
}

export default function StaffsView() {
  const queryClient = useQueryClient();
  const createDrawer = useDrawer();
  const editDrawer = useDrawer();
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [uploaderKey, setUploaderKey] = useState(0);
  const [confirmEdit, setConfirmEdit] = useState<{
    open: boolean;
    values: StaffFormValues | null;
    avatarFile: File | null;
  }>({ open: false, values: null, avatarFile: null });

  const { data: staffList = [], isLoading } = useStaffs();

  // Create
  const {
    mutate: createStaff,
    isPending: isCreating,
    errorMessage: createError,
  } = useFormMutation({
    mutationFn: ({
      values,
      avatarFile,
    }: {
      values: StaffFormValues;
      avatarFile: File | null;
    }) =>
      staffApi.create({
        name: values.name,
        description: values.description,
        avatar: avatarFile ?? undefined,
      }),
    invalidateKeys: [["staffs"]],
    onSuccess: () => {
      createDrawer.onClose();
      setUploaderKey((k) => k + 1);
      toast.success("Thêm nhân viên thành công!");
    },
    onError: (msg) => {
      toast.error(msg);
    },
  });

  // Update
  const {
    mutate: updateStaff,
    isPending: isUpdating,
    errorMessage: updateError,
  } = useFormMutation({
    mutationFn: ({
      values,
      avatarFile,
    }: {
      values: StaffFormValues;
      avatarFile: File | null;
    }) =>
      staffApi.update(editingStaff!.id, {
        name: values.name,
        description: values.description,
        isActive: values.isActive,
        avatar: avatarFile ?? undefined,
      }),
    invalidateKeys: [["staffs"]],
    onSuccess: () => {
      editDrawer.onClose();
      setEditingStaff(null);
      setUploaderKey((k) => k + 1);
      toast.success("Cập nhật nhân viên thành công!");
    },
    onError: (msg) => {
      toast.error(msg);
    },
  });

  // Toggle active
  const { mutate: toggleActive } = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      staffApi.update(id, { isActive }),
    onSuccess: (_, { isActive }) => {
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
      toast.success(isActive ? "Đã bật nhân viên." : "Đã tắt nhân viên.");
    },
    onError: (error, { isActive }) => {
      toast.error(
        getErrorMessage(
          error,
          `Không thể ${isActive ? "bật" : "tắt"} nhân viên. Vui lòng thử lại.`,
        ),
      );
    },
  });

  // Delete
  const { mutate: deleteStaff } = useMutation({
    mutationFn: (id: number) => staffApi.deactivate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
      toast.success("Đã xoá nhân viên.");
    },
    onError: () => {
      toast.error("Không thể xoá nhân viên. Vui lòng thử lại.");
    },
  });

  const openEdit = (staff: Staff) => {
    setEditingStaff(staff);
    editDrawer.onOpen();
  };

  const handleEditSubmit = (
    values: StaffFormValues,
    avatarFile: File | null,
  ) => {
    setConfirmEdit({ open: true, values, avatarFile });
  };

  const handleConfirmEdit = () => {
    if (confirmEdit.values) {
      updateStaff({
        values: confirmEdit.values,
        avatarFile: confirmEdit.avatarFile,
      });
    }
    setConfirmEdit({ open: false, values: null, avatarFile: null });
  };

  return (
    <>
      <PageHeader title="Nhân viên">
        <Button onClick={createDrawer.onOpen}>
          <Plus className="w-4 h-4" />
          Thêm nhân viên
        </Button>
      </PageHeader>

      {isLoading ? (
        <LoadingSpinner />
      ) : staffList.length === 0 ? (
        <EmptyState title="Chưa có nhân viên nào" />
      ) : (
        // ảnh đại diện trình bày như polaroid trên bảng ảnh của tiệm
        <ul className="grid gap-x-5 gap-y-8 [grid-template-columns:repeat(auto-fill,minmax(210px,1fr))]">
          {staffList.map((staff) => {
            const avatarSrc = staff.avatarUrl?.avatar ?? FALLBACK_IMAGE;
            return (
              <li
                key={staff.id}
                className="flex flex-col bg-surface p-2.5 shadow-[0_1px_3px_rgb(37_39_38/0.14)]"
              >
                <div className="relative aspect-[4/5] bg-wall">
                  <Image
                    src={
                      typeof avatarSrc === "string" ? avatarSrc : avatarSrc.src
                    }
                    alt={staff.name}
                    fill
                    className={cn(
                      staff.avatarUrl ? "object-cover" : "object-contain p-10",
                      !staff.isActive && "grayscale opacity-50",
                    )}
                    sizes="(max-width:640px) 100vw, 300px"
                  />
                </div>
                <div className="flex-1 px-1 pb-3 pt-3">
                  <h2 className="text-lg font-bold tracking-tight">
                    {staff.name}
                  </h2>
                  <p className="text-sm text-sub">
                    {truncate(staff.description)}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-line pl-1 pt-2">
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <Switch
                      checked={staff.isActive}
                      onCheckedChange={(checked) =>
                        toggleActive({ id: staff.id, isActive: checked })
                      }
                    />
                    Kích hoạt
                  </label>
                  <RowActions
                    onEdit={() => openEdit(staff)}
                    onDelete={() => deleteStaff(staff.id)}
                    deleteTitle="Xoá nhân viên?"
                    deleteDescription={`Nhân viên "${staff.name}" sẽ bị xoá. Hành động này không thể hoàn tác.`}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Create Drawer */}
      <AppDrawer
        open={createDrawer.open}
        onClose={createDrawer.onClose}
        title="Thêm nhân viên"
        isLoading={isCreating}
      >
        <StaffForm
          key={`create-${uploaderKey}`}
          errorMessage={createError}
          isPending={isCreating}
          onSubmit={(values, avatarFile) => createStaff({ values, avatarFile })}
          onCancel={createDrawer.onClose}
        />
      </AppDrawer>

      {/* Edit Drawer */}
      <AppDrawer
        open={editDrawer.open}
        onClose={() => {
          editDrawer.onClose();
          setEditingStaff(null);
        }}
        title="Chỉnh sửa nhân viên"
        isLoading={isUpdating}
      >
        {editingStaff && (
          <StaffForm
            key={`edit-${editingStaff.id}-${uploaderKey}`}
            errorMessage={updateError}
            defaultValues={{
              name: editingStaff.name,
              description: editingStaff.description ?? "",
              isActive: editingStaff.isActive,
            }}
            showIsActive
            currentAvatarUrl={editingStaff.avatarUrl?.thumbnail}
            isPending={isUpdating}
            onSubmit={handleEditSubmit}
            onCancel={() => {
              editDrawer.onClose();
              setEditingStaff(null);
            }}
          />
        )}
      </AppDrawer>

      {/* Edit confirmation */}
      <ConfirmDialog
        open={confirmEdit.open}
        onOpenChange={(o) => setConfirmEdit((s) => ({ ...s, open: o }))}
        title="Xác nhận chỉnh sửa?"
        description="Bạn có chắc muốn lưu thay đổi cho nhân viên này không?"
        confirmLabel="Lưu thay đổi"
        onConfirm={handleConfirmEdit}
      />
    </>
  );
}
