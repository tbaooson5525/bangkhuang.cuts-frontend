"use client";

import { Toaster as SonnerToaster } from "sonner";

type ToasterProps = React.ComponentProps<typeof SonnerToaster>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <SonnerToaster
      theme='light'
      className='toaster group'
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-surface group-[.toaster]:text-ink group-[.toaster]:border-line group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-sub",
          actionButton:
            "group-[.toast]:bg-ink group-[.toast]:text-paper",
          cancelButton:
            "group-[.toast]:bg-wall group-[.toast]:text-sub",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
