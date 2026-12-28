import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import authApi from "@/api/authApi";
import { disablePush } from "@/lib/push";

export function useSignOut() {
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      await disablePush().catch(() => {});
      return authApi.logout();
    },
    onSuccess: () => router.push("/login"),
    onError: () => alert("Đăng xuất thất bại, vui lòng thử lại"),
    retry: 3,
  });
}
