import type { Appointment } from "@/lib/types";

export const TABS = ["Năm", "Tháng", "Ngày"] as const;
export type Tab = (typeof TABS)[number];

export function aggregate(
  appointments: Appointment[],
  tab: Tab,
): { label: string; thisYear: number; lastYear: number }[] {
  // tính mỗi lần gọi: tab admin có thể mở qua đêm
  const now = new Date();
  const thisYear = now.getFullYear();
  const lastYear = thisYear - 1;
  const thisMonth = now.getMonth();

  const buckets = new Map<string, { thisYear: number; lastYear: number }>();
  const ensure = (key: string) => {
    if (!buckets.has(key)) buckets.set(key, { thisYear: 0, lastYear: 0 });
    return buckets.get(key)!;
  };

  if (tab === "Năm") {
    const MONTHS = [
      "T1",
      "T2",
      "T3",
      "T4",
      "T5",
      "T6",
      "T7",
      "T8",
      "T9",
      "T10",
      "T11",
      "T12",
    ];
    MONTHS.forEach((m) => ensure(m));
    for (const appt of appointments) {
      const d = new Date(appt.appointmentStart);
      const y = d.getFullYear();
      const m = MONTHS[d.getMonth()];
      if (y === thisYear) ensure(m).thisYear++;
      if (y === lastYear) ensure(m).lastYear++;
    }
    return MONTHS.map((m) => ({ label: m, ...buckets.get(m)! }));
  }

  if (tab === "Tháng") {
    const daysInMonth = new Date(thisYear, thisMonth + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) ensure(String(d));
    const prevMonth = thisMonth === 0 ? 11 : thisMonth - 1;
    const prevMonthYear = thisMonth === 0 ? lastYear : thisYear;
    for (const appt of appointments) {
      const d = new Date(appt.appointmentStart);
      const day = String(d.getDate());
      if (d.getFullYear() === thisYear && d.getMonth() === thisMonth)
        ensure(day).thisYear++;
      if (d.getFullYear() === prevMonthYear && d.getMonth() === prevMonth)
        ensure(day).lastYear++;
    }
    return Array.from(buckets.entries()).map(([label, v]) => ({ label, ...v }));
  }

  // Ngày
  const HOURS = Array.from({ length: 24 }, (_, i) => `${i}h`);
  HOURS.forEach((h) => ensure(h));
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const yesterday = today - 86_400_000;
  for (const appt of appointments) {
    const d = new Date(appt.appointmentStart);
    const hour = `${d.getHours()}h`;
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    if (day === today) ensure(hour).thisYear++;
    if (day === yesterday) ensure(hour).lastYear++;
  }
  return HOURS.map((h) => ({ label: h, ...buckets.get(h)! }));
}
