/** Local date as YYYY-MM-DD (the format <input type="date"> uses). */
export const dayKey = (d: Date = new Date()) => d.toLocaleDateString("en-CA");

const midnight = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
};

/** Whole days from today until `key` (negative = in the past). */
export function daysFromToday(key: string) {
  return Math.round((midnight(key) - midnight(dayKey())) / 86400000);
}

export function relativeDay(key: string) {
  const n = daysFromToday(key);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  return n > 0 ? `In ${n} days` : `${-n} days ago`;
}

export const prettyDay = (key: string) =>
  new Date(midnight(key)).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
