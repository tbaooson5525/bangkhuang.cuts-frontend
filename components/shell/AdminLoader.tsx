"use client";

import dynamic from "next/dynamic";
import LoadingSpinner from "@/components/shared/LoadingSpinner";

// Admin nằm sau đăng nhập nên render hoàn toàn ở client
const AdminApp = dynamic(() => import("./AdminApp"), {
  ssr: false,
  loading: () => (
    <div className="grid h-dvh place-items-center">
      <LoadingSpinner />
    </div>
  ),
});

export default function AdminLoader() {
  return <AdminApp />;
}
