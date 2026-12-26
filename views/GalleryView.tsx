"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import AppDrawer from "@/components/shared/AppDrawer";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
const AddImagesDrawer = dynamic(() => import("@/components/gallery/AddImagesDrawer"), {
  ssr: false,
  loading: () => <button disabled className="h-10 rounded-md bg-ink px-4 text-sm font-bold text-paper opacity-60">Thêm ảnh</button>,
});
import GalleryThemeForm, {
  ThemeFormValues,
} from "@/components/gallery/GalleryThemeForm";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useDrawer } from "@/hooks/useDrawer";
import { useFormMutation } from "@/hooks/useFormMutation";
import galleryApi from "@/api/galleryApi";
import type { GalleryTheme } from "@/lib/types";
import PageHeader from "@/components/shared/PageHeader";
import EmptyState from "@/components/shared/EmptyState";
import Chip from "@/components/shared/Chip";
import { useThemes } from "@/hooks/queries";
import IconAction from "@/components/shared/IconAction";
import ImageManager from "@/components/gallery/ImageManager";
import { getErrorMessage } from "@/lib/errors";

export default function GalleryView() {
  const queryClient = useQueryClient();
  const createThemeDrawer = useDrawer();
  const [editingTheme, setEditingTheme] = useState<GalleryTheme | null>(null);
  const [activeThemeId, setActiveThemeId] = useState<number | null>(null);

  const [confirmDeleteTheme, setConfirmDeleteTheme] =
    useState<GalleryTheme | null>(null);
  const [confirmEditTheme, setConfirmEditTheme] = useState<{
    open: boolean;
    values: ThemeFormValues | null;
  }>({ open: false, values: null });

  const { data: themes = [], isLoading } = useThemes();

  const displayedThemeId = activeThemeId ?? themes[0]?.id ?? null;
  const activeTheme = themes.find((t) => t.id === displayedThemeId);

  const {
    mutate: createTheme,
    isPending: isCreating,
    errorMessage: createError,
  } = useFormMutation({
    mutationFn: (values: ThemeFormValues) =>
      galleryApi.createTheme({ name: values.name, slug: values.slug }),
    invalidateKeys: [["gallery-themes"]],
    onSuccess: () => {
      createThemeDrawer.onClose();
      toast.success("Tạo tag thành công!");
    },
    onError: (msg) => {
      toast.error(msg);
    },
  });

  const {
    mutate: updateTheme,
    isPending: isUpdating,
    errorMessage: updateError,
  } = useFormMutation({
    mutationFn: ({ id, values }: { id: number; values: ThemeFormValues }) =>
      galleryApi.updateTheme(id, { name: values.name, slug: values.slug }),
    invalidateKeys: [["gallery-themes"]],
    onSuccess: () => {
      setEditingTheme(null);
      toast.success("Cập nhật tag thành công!");
    },
    onError: (msg) => {
      toast.error(msg);
    },
  });
  const showError = (e: unknown) =>
    toast.error(getErrorMessage(e, "Thao tác thất bại"));

  const { mutate: deleteTheme } = useMutation({
    mutationFn: (id: number) => galleryApi.deleteTheme(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery-themes"] });
      toast.success("Đã xoá tag.");
    },
    onError: showError,
  });

  const handleEditSubmit = (values: ThemeFormValues) => {
    setConfirmEditTheme({ open: true, values });
  };

  const handleConfirmEditTheme = () => {
    if (confirmEditTheme.values && editingTheme) {
      updateTheme({ id: editingTheme.id, values: confirmEditTheme.values });
    }
    setConfirmEditTheme({ open: false, values: null });
  };

  return (
    <>
      <PageHeader title="Thư viện ảnh">
        <Button variant="outline" onClick={createThemeDrawer.onOpen}>
          <Plus className="w-4 h-4" />
          Thêm tag
        </Button>
        <AddImagesDrawer />
      </PageHeader>

      {isLoading ? (
        <LoadingSpinner />
      ) : themes.length === 0 ? (
        <EmptyState title="Chưa có tag nào">
          <Button variant="outline" onClick={createThemeDrawer.onOpen}>
            Tạo tag đầu tiên
          </Button>
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-5">
          <nav aria-label="Danh sách tag" className="flex flex-wrap gap-2">
            {themes.map((theme) => (
              <Chip
                key={theme.id}
                selected={displayedThemeId === theme.id}
                onClick={() => setActiveThemeId(theme.id)}
              >
                {theme.name}
                <span className="ml-2 text-xs tabular-nums opacity-70">{theme.images.length}</span>
              </Chip>
            ))}
          </nav>

          {activeTheme && (
            <>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold tracking-tight">{activeTheme.name}</h2>
                  <p className="text-xs text-sub">
                    /{activeTheme.slug}, {activeTheme.images.length} ảnh
                  </p>
                </div>
                <div className="flex gap-1">
                  <IconAction aria-label="Sửa tag" onClick={() => setEditingTheme(activeTheme)}>
                    <Pencil className="w-4 h-4" />
                  </IconAction>
                  <IconAction aria-label="Xoá tag" tone="danger" onClick={() => setConfirmDeleteTheme(activeTheme)}>
                    <Trash2 className="w-4 h-4" />
                  </IconAction>
                </div>
              </div>
              <div className="flex min-w-0 flex-col gap-4">
                <ImageManager theme={activeTheme} themes={themes} />
              </div>
            </>
          )}
        </div>
      )}

      {/* Create theme drawer */}
      <AppDrawer
        open={createThemeDrawer.open}
        onClose={createThemeDrawer.onClose}
        title="Thêm tag"
        isLoading={isCreating}
      >
        <GalleryThemeForm
          isPending={isCreating}
          onSubmit={(values) => createTheme(values)}
          onCancel={createThemeDrawer.onClose}
          errorMessage={createError}
        />
      </AppDrawer>

      {/* Edit theme drawer */}
      <AppDrawer
        open={!!editingTheme}
        onClose={() => setEditingTheme(null)}
        title="Chỉnh sửa tag"
        isLoading={isUpdating}
      >
        {editingTheme && (
          <GalleryThemeForm
            errorMessage={updateError}
            defaultValues={{ name: editingTheme.name, slug: editingTheme.slug }}
            isPending={isUpdating}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditingTheme(null)}
          />
        )}
      </AppDrawer>

      {/* Confirm: delete theme */}
      <ConfirmDialog
        open={!!confirmDeleteTheme}
        onOpenChange={(o) => !o && setConfirmDeleteTheme(null)}
        title="Xoá tag?"
        description={`Tag "${confirmDeleteTheme?.name}" và toàn bộ ảnh trong tag sẽ bị xoá. Hành động này không thể hoàn tác.`}
        confirmLabel="Xoá tag"
        onConfirm={() => {
          if (confirmDeleteTheme) deleteTheme(confirmDeleteTheme.id);
          setConfirmDeleteTheme(null);
        }}
      />

      {/* Confirm: edit theme */}
      <ConfirmDialog
        open={confirmEditTheme.open}
        onOpenChange={(o) => setConfirmEditTheme((s) => ({ ...s, open: o }))}
        title="Xác nhận chỉnh sửa?"
        description="Bạn có chắc muốn lưu thay đổi cho tag này không?"
        confirmLabel="Lưu thay đổi"
        onConfirm={handleConfirmEditTheme}
      />
    </>
  );
}
