const UNITS = [
  ['d', 86400],
  ['h', 3600],
  ['m', 60],
];

/** Full date as TaskPlanet shows it, e.g. "Sun, 27 Dec, 2026, 2:17 am". */
export const fullDate = (value) =>
  new Date(value).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

/** Short age such as "5m" or "3d"; switches to a date after a week. */
export function timeAgo(value) {
  const date = new Date(value);
  const seconds = (Date.now() - date.getTime()) / 1000;
  if (seconds > 7 * 86400) {
    return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }
  const unit = UNITS.find(([, size]) => seconds >= size);
  return unit ? `${Math.floor(seconds / unit[1])}${unit[0]}` : 'Just now';
}
