/** Football season label for a date, e.g. "2026/27". Seasons turn over in July. */
export function seasonLabel(date: Date): string {
  const start = date.getMonth() >= 6 ? date.getFullYear() : date.getFullYear() - 1;
  return `${start}/${String((start + 1) % 100).padStart(2, "0")}`;
}
