import { DAYS, formatHour, slotId } from "./availability";
import type { ProgramFilter } from "./program-search";

/** Published program hours, never a student's private calendar. */
export type ProgramTime = { day: number; start: number; end: number; firstDate?: string | null; lastDate?: string | null };

export function programFilterTags({
  free = false, online = false, afterSchool = false, times = [],
}: {
  free?: boolean; online?: boolean; afterSchool?: boolean; times?: readonly ProgramTime[];
}): ProgramFilter[] {
  const tags: ProgramFilter[] = [];
  if (free) tags.push("free");
  if (online) tags.push("online");
  if (afterSchool || times.some(time => time.day >= 1 && time.day <= 5 && time.start >= 15 * 60)) tags.push("after-school");
  return tags;
}

export function fitProgramTimes(times: readonly ProgramTime[], slots: readonly string[]) {
  if (!times.length || !slots.length) return null;
  const plan = new Set(slots);
  return times.every(({ day, start, end }) => {
    for (let hour = Math.floor(start / 60); hour < Math.ceil(end / 60); hour++) {
      if (!plan.has(slotId(day, hour))) return false;
    }
    return true;
  });
}

function timeLabel(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const minute = Math.floor(minutes % 60);
  if (minute === 0) return formatHour(hour);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")}${hour < 12 ? "am" : "pm"}`;
}

export function programSchedule(times: readonly ProgramTime[], limit = 2) {
  if (!times.length) return "Time not published. Check with the provider.";
  const date = (value: string) => new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium", timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
  const names = times.slice(0, limit).map(({ day, start, end, firstDate, lastDate }) =>
    `${DAYS.find(entry => entry.id === day)?.name}, ${timeLabel(start)}–${timeLabel(end)} ET${firstDate ? ` from ${date(firstDate)}` : ""}${lastDate ? ` through ${date(lastDate)}` : ""}`,
  );
  return `${names.join(" · ")}${times.length > limit ? ` · +${times.length - limit} more` : ""}`;
}
