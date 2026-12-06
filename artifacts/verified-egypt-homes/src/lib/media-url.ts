export function mediaUrl(value?: string): string {
  if (!value) return "";
  if (value.startsWith("/objects/uploads/")) return `/api/storage${value}`;
  return value;
}
