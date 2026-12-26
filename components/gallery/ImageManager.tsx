"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Trash2 } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/shared/EmptyState";
import { cn } from "@/lib/utils";
import galleryApi from "@/api/galleryApi";
import { getErrorMessage } from "@/lib/errors";
import type { GalleryTheme } from "@/lib/types";

export default function ImageManager({
  theme,
  themes,
}: {
  theme: GalleryTheme;
  themes: GalleryTheme[];
}) {
  const queryClient = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState<number[] | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const picked = selected.filter((id) => theme.images.some((i) => i.id === id));

  const done = (msg: string) => {
    queryClient.invalidateQueries({ queryKey: ["gallery-themes"] });
    setSelected([]);
    toast.success(msg);
  };
  const fail = (e: unknown) =>
    toast.error(getErrorMessage(e, "Thao tác thất bại"));

  const { mutate: deleteImages } = useMutation({
    mutationFn: (ids: number[]) => galleryApi.deleteImages(ids),
    onSuccess: () => done("Đã xoá ảnh."),
    onError: fail,
  });
  const { mutate: moveImages } = useMutation({
    mutationFn: (themeId: number) => galleryApi.moveImages(picked, themeId),
    onSuccess: () => done("Đã chuyển tag."),
    onError: fail,
  });
  const toggle = (id: number) =>
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id],
    );

  return (
    <>
      {theme.images.length > 0 && (
        <div className="sticky top-0 z-10 -mx-1 flex flex-wrap items-center gap-2 bg-paper px-1 py-2 text-sm">
          <Button
            variant="outline"
            onClick={() => setSelected(theme.images.map((i) => i.id))}
          >
            Chọn tất cả
          </Button>
          {picked.length > 0 && (
            <>
              <span className="font-bold">Đã chọn {picked.length}</span>
              <select
                aria-label="Chuyển sang tag"
                value=""
                onChange={(e) => moveImages(Number(e.target.value))}
                className="h-10 rounded-md border border-line bg-surface px-2"
              >
                <option value="" disabled>
                  Chuyển sang tag…
                </option>
                {themes
                  .filter((t) => t.id !== theme.id)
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

      {theme.images.length === 0 ? (
        <EmptyState title="Tag này chưa có ảnh nào" />
      ) : (
        <div className="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(140px,1fr))]">
          {theme.images.map((image) => (
            <div
              key={image.id}
              onClick={() => toggle(image.id)}
              // content-visibility: trình duyệt bỏ qua việc vẽ ảnh ngoài màn hình
              className={cn(
                "group relative aspect-square cursor-pointer bg-wall [content-visibility:auto]",
                picked.includes(image.id) && "shadow-[inset_0_0_0_4px_#CA3A3A]",
              )}
            >
              <Image
                src={image.thumbnailUrl}
                alt=""
                fill
                className={cn("object-cover transition-transform", picked.includes(image.id) && "scale-[0.92]")}
                sizes="(max-width:640px) 50vw, 200px"
              />
              <button
                type="button"
                aria-label="Chọn ảnh"
                aria-pressed={picked.includes(image.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(image.id);
                }}
                className={cn(
                  "absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-sm border-2 border-paper",
                  picked.includes(image.id) ? "bg-shu text-paper" : "bg-ink/30",
                )}
              >
                {picked.includes(image.id) && <Check className="h-4 w-4" />}
              </button>
              <button
                type="button"
                aria-label="Xoá ảnh"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDelete([image.id]);
                }}
                className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-sm bg-paper text-shu-dark opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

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
    </>
  );
}
