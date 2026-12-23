"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Pencil, Plus } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

import AppDrawer from "@/components/shared/AppDrawer";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import AddImagesDrawer from "@/components/gallery/AddImagesDrawer";
import GalleryThemeForm, {
  ThemeFormValues,
} from "@/components/gallery/GalleryThemeForm";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useDrawer } from "@/hooks/useDrawer";
import { useFormMutation } from "@/hooks/useFormMutation";
import galleryApi from "@/api/galleryApi";
import type { GalleryTheme } from "@/lib/types";
import { cn } from "@/lib/utils";
import PageTitle from "@/components/shared/PageTitle";
import { isAxiosError } from "axios";

export default function GalleryPage() {
  const queryClient = useQueryClient();
  const createThemeDrawer = useDrawer();
  const [editingTheme, setEditingTheme] = useState<GalleryTheme | null>(null);
  const [activeThemeId, setActiveThemeId] = useState<number | null>(null);

  const [confirmDeleteTheme, setConfirmDeleteTheme] =
    useState<GalleryTheme | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number[] | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [confirmEditTheme, setConfirmEditTheme] = useState<{
    open: boolean;
    values: ThemeFormValues | null;
  }>({ open: false, values: null });

  const { data: themes = [], isLoading } = useQuery<GalleryTheme[]>({
    queryKey: ["gallery-themes"],
    queryFn: () => galleryApi.getThemes().then((r) => r.data),
  });

  const displayedThemeId = activeThemeId ?? themes[0]?.id ?? null;
  const activeTheme = themes.find((t) => t.id === displayedThemeId);
  const picked = selected.filter((id) =>
    activeTheme?.images.some((i) => i.id === id),
  );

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
    toast.error(
      (isAxiosError(e) && e.response?.data?.message) || "Thao tác thất bại",
    );

  const { mutate: deleteTheme } = useMutation({
    mutationFn: (id: number) => galleryApi.deleteTheme(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery-themes"] });
      toast.success("Đã xoá tag.");
    },
    onError: showError,
  });

  const afterBulk = (msg: string) => {
    queryClient.invalidateQueries({ queryKey: ["gallery-themes"] });
    setSelected([]);
    toast.success(msg);
  };

  const { mutate: deleteImages } = useMutation({
    mutationFn: (ids: number[]) => galleryApi.deleteImages(ids),
    onSuccess: () => afterBulk("Đã xoá ảnh."),
    onError: showError,
  });

  const { mutate: moveImages } = useMutation({
    mutationFn: (themeId: number) => galleryApi.moveImages(picked, themeId),
    onSuccess: () => afterBulk("Đã chuyển tag."),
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
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <PageTitle text="Gallery" />
        <div className="flex gap-2">
          <Button variant="outline" onClick={createThemeDrawer.onOpen}>
            <Plus className="w-4 h-4 mr-1" />
            Thêm tag
          </Button>
          <AddImagesDrawer />
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : themes.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-neutral-400 dark:text-white/30">
          <p className="text-sm">Chưa có tag nào</p>
          <Button variant="outline" onClick={createThemeDrawer.onOpen}>
            Tạo tag đầu tiên
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Theme tabs */}
          <div className="flex items-center gap-2 flex-wrap">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => setActiveThemeId(theme.id)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-sm font-medium border transition-colors",
                  displayedThemeId === theme.id
                    ? "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 border-neutral-900 dark:border-white"
                    : "border-neutral-200 dark:border-white/10 hover:border-neutral-400 dark:hover:border-white/30 text-neutral-600 dark:text-white/60",
                )}
              >
                {theme.name}
                <span className="ml-1.5 text-xs opacity-60">
                  ({theme.images.length})
                </span>
              </button>
            ))}
          </div>

          {/* Active theme header */}
          {activeTheme && (
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-neutral-900 dark:text-white">
                  {activeTheme.name}
                </h2>
                <p className="text-xs text-neutral-400 dark:text-white/30">
                  /{activeTheme.slug} · {activeTheme.images.length} ảnh
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingTheme(activeTheme)}
                  className="p-1.5 rounded-lg text-neutral-400 dark:text-white/30 hover:bg-neutral-100 dark:hover:bg-white/[0.06] hover:text-neutral-700 dark:hover:text-white transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setConfirmDeleteTheme(activeTheme)}
                  className="p-1.5 rounded-lg text-neutral-400 dark:text-white/30 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
          {activeTheme && activeTheme.images.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap text-sm">
              <Button
                variant="outline"
                onClick={() => setSelected(activeTheme.images.map((i) => i.id))}
              >
                Chọn tất cả
              </Button>
              {picked.length > 0 && (
                <>
                  <span>Đã chọn {picked.length}</span>
                  <select
                    value=""
                    onChange={(e) => moveImages(Number(e.target.value))}
                    className="h-9 rounded-md border bg-background px-2"
                  >
                    <option value="" disabled>
                      Chuyển sang tag…
                    </option>
                    {themes
                      .filter((t) => t.id !== activeTheme.id)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                  <Button
                    variant="outline"
                    onClick={() => setConfirmDelete(picked)}
                  >
                    Xoá
                  </Button>
                  <Button variant="outline" onClick={() => setSelected([])}>
                    Bỏ chọn
                  </Button>
                </>
              )}
            </div>
          )}

          {/* Images grid */}
          {activeTheme &&
            (activeTheme.images.length === 0 ? (
              <div className="flex items-center justify-center py-20 text-neutral-400 dark:text-white/30 text-sm border-2 border-dashed border-neutral-200 dark:border-white/[0.08] rounded-2xl">
                Tag này chưa có ảnh nào
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {activeTheme.images.map((image) => (
                  <div
                    key={image.id}
                    onClick={() =>
                      setSelected((s) =>
                        s.includes(image.id)
                          ? s.filter((x) => x !== image.id)
                          : [...s, image.id],
                      )
                    }
                    style={{
                      outline: picked.includes(image.id)
                        ? "3px solid #3b82f6"
                        : undefined,
                    }}
                    className="group relative aspect-square rounded-xl overflow-hidden bg-neutral-200 dark:bg-white/[0.06]"
                  >
                    <Image
                      src={image.thumbnailUrl}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 20vw"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDelete([image.id]);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-2 rounded-full bg-red-500 text-white transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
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
          errorMessage={updateError}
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
            errorMessage={createError}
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

      {/* Confirm: delete image */}
      <ConfirmDialog
        open={confirmDelete !== null}
        onOpenChange={(o) => !o && setConfirmDelete(null)}
        title="Xoá ảnh?"
        description={`${confirmDelete?.length ?? 0} ảnh sẽ bị xoá. Không thể hoàn tác.`}
        confirmLabel="Xoá ảnh"
        onConfirm={() => {
          if (confirmDelete) deleteImages(confirmDelete);
          setConfirmDelete(null);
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
    </div>
  );
}
