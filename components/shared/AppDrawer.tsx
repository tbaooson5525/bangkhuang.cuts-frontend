"use client";

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import LoadingSpinner from "./LoadingSpinner";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  isLoading?: boolean;
};

export default function AppDrawer({
  open,
  onClose,
  title,
  children,
  isLoading,
}: Props) {
  return (
    <Drawer
      open={open}
      onOpenChange={(o) => {
        if (!o && !isLoading) onClose();
      }}
      direction="right"
    >
      <DrawerContent
        aria-describedby={undefined}
        className="inset-y-0 right-0 w-full sm:w-[440px]"
      >
        <DrawerHeader className="shrink-0 border-b border-line px-6 py-5 text-left">
          <DrawerTitle className="text-xl font-bold tracking-tight">
            {title}
          </DrawerTitle>
        </DrawerHeader>
        <div className="scroll-quiet relative flex-1 overflow-y-auto p-6">
          {children}
          {isLoading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-paper/70">
              <LoadingSpinner />
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
