"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import AppDrawer from "@/components/shared/AppDrawer";
import RowActions from "@/components/shared/RowActions";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import type { ServiceFormValues } from "@/components/services/ServiceForm";
const ServiceForm = dynamic(() => import("@/components/services/ServiceForm"), {
  ssr: false,
  loading: () => <LoadingSpinner />,
});
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useDrawer } from "@/hooks/useDrawer";
import { useFormMutation } from "@/hooks/useFormMutation";
import serviceApi from "@/api/serviceApi";
import type { Service } from "@/lib/types";
import PageHeader from "@/components/shared/PageHeader";
import EmptyState from "@/components/shared/EmptyState";
import { cn } from "@/lib/utils";
import { useServices } from "@/hooks/queries";
import { getErrorMessage } from "@/lib/errors";

export default function ServicesView() {
  const queryClient = useQueryClient();
  const createDrawer = useDrawer();
  const editDrawer = useDrawer();
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [confirmEdit, setConfirmEdit] = useState<{
    open: boolean;
    values: ServiceFormValues | null;
  }>({ open: false, values: null });

  const { data: services = [], isLoading } = useServices();

  // Create
  const { mutate: createService, isPending: isCreating } = useFormMutation({
    mutationFn: (values: ServiceFormValues) =>
      serviceApi.create({
        name: values.name,
        price: Number(values.price),
        description: values.description,
      }),
    invalidateKeys: [["services"]],
    onSuccess: () => {
      createDrawer.onClose();
      toast.success("Tạo dịch vụ thành công!");
    },
    onError: (msg) => {
      toast.error(msg);
    },
  });

  // Update
  const { mutate: updateService, isPending: isUpdating } = useFormMutation({
    mutationFn: (values: ServiceFormValues) =>
      serviceApi.update(editingService!.id, {
        name: values.name,
        price: Number(values.price),
        description: values.description,
      }),
    invalidateKeys: [["services"]],
    onSuccess: () => {
      editDrawer.onClose();
      setEditingService(null);
      toast.success("Cập nhật dịch vụ thành công!");
    },
    onError: (msg) => {
      toast.error(msg);
    },
  });

  // Toggle active
  const { mutate: toggleActive } = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      serviceApi.update(id, { isActive }),
    onSuccess: (_, { isActive }) => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success(isActive ? "Đã bật dịch vụ." : "Đã tắt dịch vụ.");
    },
    onError: (error, { isActive }) => {
      toast.error(
        getErrorMessage(
          error,
          `Không thể ${isActive ? "bật" : "tắt"} dịch vụ. Vui lòng thử lại.`,
        ),
      );
    },
  });

  // Delete
  const { mutate: deleteService } = useMutation({
    mutationFn: (id: number) => serviceApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success("Đã xoá dịch vụ.");
    },
    onError: () => {
      toast.error("Không thể xoá dịch vụ. Vui lòng thử lại.");
    },
  });

  const openEdit = (service: Service) => {
    setEditingService(service);
    editDrawer.onOpen();
  };

  const handleEditSubmit = (values: ServiceFormValues) => {
    setConfirmEdit({ open: true, values });
  };

  const handleConfirmEdit = () => {
    if (confirmEdit.values) {
      updateService(confirmEdit.values);
    }
    setConfirmEdit({ open: false, values: null });
  };

  return (
    <>
      <PageHeader title="Dịch vụ">
        <Button onClick={createDrawer.onOpen}>
          <Plus className="w-4 h-4" />
          Thêm dịch vụ
        </Button>
      </PageHeader>

      {isLoading ? (
        <LoadingSpinner />
      ) : services.length === 0 ? (
        <EmptyState title="Chưa có dịch vụ nào" />
      ) : (
        <ul className="divide-y divide-line">
          {services.map((service) => (
            <li
              key={service.id}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 py-5"
            >
              <div
                className={cn(
                  "min-w-[200px] flex-1",
                  !service.isActive && "opacity-45",
                )}
              >
                <h2 className="text-lg font-bold tracking-tight">
                  {service.name}
                </h2>
                <p className="max-w-[60ch] text-sm text-sub">
                  {service.description || "Chưa có mô tả"}
                </p>
              </div>
              <span
                className={cn(
                  "font-num text-2xl tabular-nums",
                  !service.isActive && "opacity-45",
                )}
              >
                {service.price.toLocaleString("vi-VN")}đ
              </span>
              <div className="flex items-center gap-3">
                <Switch
                  aria-label={`Kích hoạt ${service.name}`}
                  checked={service.isActive}
                  onCheckedChange={(checked) =>
                    toggleActive({ id: service.id, isActive: checked })
                  }
                />
                <RowActions
                  onEdit={() => openEdit(service)}
                  onDelete={() => deleteService(service.id)}
                  deleteTitle="Xoá dịch vụ?"
                  deleteDescription={`Dịch vụ "${service.name}" sẽ bị xoá. Hành động này không thể hoàn tác.`}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Create Drawer */}
      <AppDrawer
        open={createDrawer.open}
        onClose={createDrawer.onClose}
        title="Thêm dịch vụ"
        isLoading={isCreating}
      >
        <ServiceForm
          isPending={isCreating}
          onSubmit={createService}
          onCancel={createDrawer.onClose}
        />
      </AppDrawer>

      {/* Edit Drawer */}
      <AppDrawer
        open={editDrawer.open}
        onClose={() => {
          editDrawer.onClose();
          setEditingService(null);
        }}
        title="Chỉnh sửa dịch vụ"
        isLoading={isUpdating}
      >
        {editingService && (
          <ServiceForm
            defaultValues={{
              name: editingService.name,
              price: String(editingService.price),
              description: editingService.description ?? "",
            }}
            isPending={isUpdating}
            onSubmit={handleEditSubmit}
            onCancel={() => {
              editDrawer.onClose();
              setEditingService(null);
            }}
          />
        )}
      </AppDrawer>

      {/* Edit confirmation */}
      <ConfirmDialog
        open={confirmEdit.open}
        onOpenChange={(o) => setConfirmEdit((s) => ({ ...s, open: o }))}
        title="Xác nhận chỉnh sửa?"
        description="Bạn có chắc muốn lưu thay đổi cho dịch vụ này không?"
        confirmLabel="Lưu thay đổi"
        onConfirm={handleConfirmEdit}
      />
    </>
  );
}
