"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import AppDrawer from "@/components/shared/AppDrawer";
import ImageUploader from "@/components/shared/ImageUploader";
import ServerError from "@/components/shared/ServerError";
import FormActions from "@/components/shared/FormActions";
import { useDrawer } from "@/hooks/useDrawer";
import { useFormMutation } from "@/hooks/useFormMutation";
import galleryApi from "@/api/galleryApi";
import Chip from "@/components/shared/Chip";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useThemes } from "@/hooks/queries";

export default function AddImagesDrawer() {
  const drawer = useDrawer();
  const [selectedThemeId, setSelectedThemeId] = useState<number | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [uploaderKey, setUploaderKey] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);

  const { data: themes = [], isLoading: loadingThemes } = useThemes({
    enabled: drawer.open,
  });

  const total = themes.reduce((n, t) => n + t.images.length, 0);
  const { mutate, isPending } = useFormMutation({
    mutationFn: async () => {
      if (!selectedThemeId) throw new Error("Chưa chọn tag");
      if (imageFiles.length === 0) throw new Error("Chưa chọn ảnh");

      const sigRes = await galleryApi.getUploadSignature("gallery");
      const sig = sigRes.data;

      const images = await galleryApi.uploadManyToCloudinary(imageFiles, sig);

      return galleryApi.addImages({ themeId: selectedThemeId, images });
    },
    invalidateKeys: [["gallery-themes"]],
    onSuccess: () => {
      handleClose();
      toast.success(`Đã tải lên ${imageFiles.length} ảnh thành công!`);
    },
    onError: (msg) => {
      toast.error(msg);
    },
  });

  function handleClose() {
    drawer.onClose();
    setSelectedThemeId(null);
    setImageFiles([]);
    setUploaderKey((k) => k + 1);
    setValidationError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedThemeId) {
      setValidationError("Vui lòng chọn tag");
      return;
    }
    if (imageFiles.length === 0) {
      setValidationError("Vui lòng chọn ít nhất 1 ảnh");
      return;
    }
    const next = total + imageFiles.length;
    if (next < 20 || next > 200) {
      setValidationError(`Tổng số ảnh phải từ 20 đến 200 (hiện tại ${total})`);
      return;
    }
    setValidationError(null);
    mutate(undefined as never);
  }

  return (
    <>
      <Button onClick={drawer.onOpen}>
        <Upload className="w-4 h-4" />
        Thêm ảnh
      </Button>

      <AppDrawer
        open={drawer.open}
        onClose={handleClose}
        title="Thêm ảnh"
        isLoading={isPending}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Tag selection */}
          <div className="flex flex-col gap-2">
            <p className="text-sm font-bold">Chọn tag</p>
            {loadingThemes ? (
              <LoadingSpinner size="sm" className="justify-start py-2" />
            ) : themes.length === 0 ? (
              <p className="text-sm text-sub">
                Chưa có tag nào. Hãy tạo tag trước.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {themes.map((theme) => (
                  <Chip
                    key={theme.id}
                    selected={selectedThemeId === theme.id}
                    onClick={() => setSelectedThemeId(theme.id)}
                  >
                    {theme.name}
                  </Chip>
                ))}
              </div>
            )}
          </div>

          {/* Image upload */}
          <div className="flex flex-col gap-2">
            <p className="text-sm font-bold">
              Chọn ảnh ({imageFiles.length} ảnh)
            </p>
            <ImageUploader
              key={uploaderKey}
              multiple
              maxSizeMB={10}
              maxFiles={200 - total}
              onChange={setImageFiles}
            />
          </div>

          <ServerError message={validationError} />

          <FormActions
            isPending={isPending}
            onCancel={handleClose}
            submitLabel="Tải lên"
            pendingLabel="Đang tải lên..."
          />
        </form>
      </AppDrawer>
    </>
  );
}
