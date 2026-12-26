"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import IconAction from "@/components/shared/IconAction";

type Props = {
  onEdit: () => void;
  onDelete: () => void;
  deleteTitle?: string;
  deleteDescription?: string;
};

export default function RowActions({
  onEdit,
  onDelete,
  deleteTitle = "Xác nhận xoá",
  deleteDescription = "Hành động này không thể hoàn tác.",
}: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-end gap-1">
        <IconAction aria-label="Sửa" onClick={onEdit}>
          <Pencil className="w-4 h-4" />
        </IconAction>
        <IconAction aria-label="Xoá" tone="danger" onClick={() => setConfirmOpen(true)}>
          <Trash2 className="w-4 h-4" />
        </IconAction>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={deleteTitle}
        description={deleteDescription}
        confirmLabel="Xoá"
        onConfirm={() => {
          setConfirmOpen(false);
          onDelete();
        }}
      />
    </>
  );
}
