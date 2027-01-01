// shared formatters for shift dates, hours and rates

const dayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});
const longDayFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

export function formatRate(min: number, max: number): string {
  const lo = Math.round(min);
  const hi = Math.round(max);
  return lo === hi ? `$${lo}` : `$${lo}–${hi}`;
}

export function formatDay(value: string): string {
  return dayFormat.format(new Date(value));
}

export function formatLongDay(value: string): string {
  return longDayFormat.format(new Date(value));
}

// a value for <input type="datetime-local"> in the viewer's own time zone
export function toDateTimeLocal(value: string | Date): string {
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatShiftWhen(start: string, end: string): string {
  return `${formatDay(start)} · ${formatClockRange(start, end)}`;
}

// whole or half hours between two times, e.g. "8 hours"
export function formatDuration(start: string, end: string): string {
  const hours =
    Math.round(((new Date(end).getTime() - new Date(start).getTime()) / 3600000) * 2) / 2;
  if (hours <= 0) return "";
  return `${hours} hour${hours === 1 ? "" : "s"}`;
}

// short clock time for dense lists, e.g. "9am" or "8:30am"
export function formatClock(value: string): string {
  const d = new Date(value);
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const suffix = hours < 12 ? "am" : "pm";
  return `${hours % 12 || 12}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}${suffix}`;
}

export function formatClockRange(start: string, end: string): string {
  return `${formatClock(start)} – ${formatClock(end)}`;
}

// month and day, with the year only when it is not this one
export function formatDate(value: string): string {
  const d = new Date(value);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  });
}
