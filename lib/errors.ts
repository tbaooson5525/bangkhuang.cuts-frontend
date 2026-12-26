import { isAxiosError } from "axios";

export function getErrorMessage(
  error: unknown,
  fallback = "Lỗi server, vui lòng thử lại",
): string {
  return (isAxiosError(error) && error.response?.data?.message) || fallback;
}
