export const AVAILABILITY_STORAGE_KEY = "connectphl.availability.v1";
export const PLANNER_TIME_ZONE = "America/New_York";
export const DAYS = [
  { id: 1, name: "Monday", short: "Mon" },
  { id: 2, name: "Tuesday", short: "Tue" },
  { id: 3, name: "Wednesday", short: "Wed" },
  { id: 4, name: "Thursday", short: "Thu" },
  { id: 5, name: "Friday", short: "Fri" },
  { id: 6, name: "Saturday", short: "Sat" },
  { id: 0, name: "Sunday", short: "Sun" },
] as const;
export const HOURS = Array.from({ length: 15 }, (_, index) => index + 7);

export function slotId(day: number, hour: number) {
  return `${day}:${hour}`;
}

export function formatHour(hour: number) {
  return `${hour % 12 || 12}${hour < 12 ? "am" : "pm"}`;
}

export function dayRanges(slots: readonly string[], day: number) {
  const ranges: { start: number; end: number }[] = [];
  for (const hour of HOURS) {
    if (!slots.includes(slotId(day, hour))) continue;
    const previous = ranges.at(-1);
    if (previous?.end === hour) previous.end = hour + 1;
    else ranges.push({ start: hour, end: hour + 1 });
  }
  return ranges;
}

export function readSavedAvailability(raw: string): string[] | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const value = data as { version?: unknown; timeZone?: unknown; slots?: unknown };
    if (value.version !== 1 || value.timeZone !== PLANNER_TIME_ZONE || !Array.isArray(value.slots) || value.slots.length > 105) return null;
    const validSlots = new Set(DAYS.flatMap(day => HOURS.map(hour => slotId(day.id, hour))));
    if (!value.slots.every(slot => typeof slot === "string" && validSlots.has(slot))) return null;
    return [...new Set(value.slots as string[])].sort();
  } catch {
    return null;
  }
}

export function serializeAvailability(slots: readonly string[]) {
  return JSON.stringify({ version: 1, timeZone: PLANNER_TIME_ZONE, slots: [...slots].sort() });
}
