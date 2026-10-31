// Calendar helpers. "Today" is always the person's own day, read from the
// device clock, never worked out in UTC.

function pad(value: number) {
  return value.toString().padStart(2, '0');
}

// A Postgres `date` string for the device's local day, e.g. "2026-10-29".
export function localDateString(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function localToday(): string {
  return localDateString();
}

export function deviceTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC';
}

// "8:00 AM" -> "08:00", the shape a Postgres `time` column takes.
export function displayTimeToDb(display: string): string | null {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(display.trim());
  if (!match) return null;
  let hours = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hours += 12;
  return `${pad(hours)}:${match[2]}`;
}

// "20:30:00" -> "8:30 PM".
export function dbTimeToDisplay(value: string): string {
  const [hoursText, minutes] = value.split(':');
  const hours = Number(hoursText);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  return `${hours % 12 || 12}:${minutes} ${suffix}`;
}

// "2025-05-14T..." -> "May 2025", for Profile's member-since row.
export function formatMonthYear(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
