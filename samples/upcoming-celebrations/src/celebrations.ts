export type Kind = "birthday" | "anniversary";

/** `values` holds the profile fields the viewer may see, so any of them can be missing. */
export interface Profile {
  internalUserId: string;
  values?: Record<string, unknown>;
}

export interface Celebration {
  key: string;
  kind: Kind;
  name: string;
  date: Date;
  years?: number;
}

export type UpcomingDates = Map<string, { date: Date; years?: number }>;

export const MAX_DAYS = 31;
const MAX_YEARS = 100;

const isLeapYear = (year: number) => new Date(year, 1, 29).getDate() === 29;
const pad = (value: number, length: number) => String(value).padStart(length, "0");

/**
 * Maps every profile value that is celebrated from today until `days` days from now to its celebration.
 *
 * The search only finds exact values, so past years are listed one by one. Only calendar days are compared and
 * profile values are never parsed into a `Date`, so the viewer's time zone cannot shift them.
 */
export function getUpcomingDates(format: string, days: number, today = new Date()): UpcomingDates {
  const upcoming: UpcomingDates = new Map();
  const add = (date: Date, month: number, day: number) => {
    const value = format.replace("MM", pad(month, 2)).replace("DD", pad(day, 2));
    if (!value.includes("YYYY")) {
      upcoming.set(value, { date });
      return;
    }
    for (let years = 1; years <= MAX_YEARS; years++) {
      upcoming.set(value.replace("YYYY", pad(date.getFullYear() - years, 4)), { date, years });
    }
  };

  for (let offset = 0; offset <= days; offset++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    add(date, month, day);
    // 29 February is celebrated on 28 February when the year has no leap day.
    if (month === 2 && day === 28 && !isLeapYear(date.getFullYear())) add(date, 2, 29);
  }
  return upcoming;
}

export function toCelebrations(kind: Kind, field: string, profiles: Profile[], upcoming: UpcomingDates): Celebration[] {
  return profiles.flatMap(({ internalUserId, values = {} }) => {
    const match = upcoming.get(String(values[field]));
    if (!match) return [];
    const name = [values.firstName, values.lastName].filter(Boolean).join(" ") || "A colleague";
    return [{ key: `${kind}-${internalUserId}`, kind, name, ...match }];
  });
}
