import { notFound, redirect } from "next/navigation";
import AdminLoader from "@/components/shell/AdminLoader";
import { isViewKey } from "@/components/shell/routes";

// Toàn bộ admin là một trang duy nhất; việc đổi mục diễn ra ở client.
export default async function AdminPage({
  params,
}: {
  params: Promise<{ view?: string[] }>;
}) {
  const { view } = await params;
  if (!view) redirect("/admin/dashboard");
  if (view.length !== 1 || !isViewKey(view[0])) notFound();
  return <AdminLoader />;
}
