import { TODAY } from "@/constants";

/** Options for "within the last N days" `select` filters, keyed by N. */
export const DATE_RANGE_OPTIONS = {
  "7": "Last 7 days",
  "30": "Last 30 days",
  "90": "Last 90 days",
  "365": "Last year",
};

export type DateRange = keyof typeof DATE_RANGE_OPTIONS;

export function isWithinDays(dateStr: string, days: number): boolean {
  const date = new Date(dateStr);
  const diffMs = TODAY.getTime() - date.getTime();
  return diffMs <= days * 24 * 60 * 60 * 1000 && diffMs >= 0;
}

export function getDaysSince(dateStr: string): number {
  const date = new Date(dateStr);
  const diffTime = TODAY.getTime() - date.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
