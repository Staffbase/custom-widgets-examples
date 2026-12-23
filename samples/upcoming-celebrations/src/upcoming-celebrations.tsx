import { useEffect, useState } from "react";
import { searchProfiles } from "./api";
import { type Celebration, getUpcomingDates, type Kind, MAX_DAYS, toCelebrations } from "./celebrations";

export interface UpcomingCelebrationsProps {
  birthdayfield?: string;
  birthdayformat?: string;
  anniversaryfield?: string;
  anniversaryformat?: string;
  days?: number;
  contentLanguage?: string;
}

interface Result {
  celebrations: Celebration[];
  truncated: boolean;
}

async function load(kind: Kind, field = "", format = "YYYY-MM-DD", days: number, signal: AbortSignal): Promise<Result> {
  if (!field) return { celebrations: [], truncated: false };
  const upcoming = getUpcomingDates(format, days);
  const { profiles, truncated } = await searchProfiles(field, [...upcoming.keys()], signal);
  return { celebrations: toCelebrations(kind, field, profiles, upcoming), truncated };
}

const describe = ({ kind, years }: Celebration) => {
  if (kind === "birthday") return "Birthday";
  return years ? `Work anniversary (${years} ${years === 1 ? "year" : "years"})` : "Work anniversary";
};

export function UpcomingCelebrations(props: UpcomingCelebrationsProps) {
  const { birthdayfield, birthdayformat, anniversaryfield, anniversaryformat, contentLanguage } = props;
  const days = Math.min(Math.max(Math.floor(Number(props.days ?? 14)) || 0, 0), MAX_DAYS);
  const [result, setResult] = useState<Result | "loading" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setResult("loading");
    Promise.all([
      load("birthday", birthdayfield, birthdayformat, days, signal),
      load("anniversary", anniversaryfield, anniversaryformat, days, signal),
    ])
      .then((results) => {
        if (signal.aborted) return;
        setResult({
          celebrations: results
            .flatMap(({ celebrations }) => celebrations)
            .sort((a, b) => a.date.getTime() - b.date.getTime() || a.name.localeCompare(b.name)),
          truncated: results.some(({ truncated }) => truncated),
        });
      })
      .catch((error) => {
        if (signal.aborted) return;
        console.error("Upcoming celebrations could not be loaded", error);
        setResult("error");
      });
    return () => controller.abort();
  }, [birthdayfield, birthdayformat, anniversaryfield, anniversaryformat, days]);

  if (!birthdayfield && !anniversaryfield) return <p>Please configure a birthday or work anniversary field.</p>;
  if (result === "loading") return <p>Loading celebrations…</p>;
  if (result === "error") return <p role="alert">Celebrations could not be loaded.</p>;
  if (result.celebrations.length === 0) return <p>No upcoming celebrations.</p>;

  const locale = contentLanguage?.replace("_", "-") || undefined;
  return (
    <>
      <ul>
        {result.celebrations.map((celebration) => (
          <li key={celebration.key}>
            <strong>{celebration.name}</strong>, {describe(celebration)},{" "}
            {celebration.date.toLocaleDateString(locale, { day: "numeric", month: "long" })}
          </li>
        ))}
      </ul>
      {result.truncated && <p>Not all celebrations are shown.</p>}
    </>
  );
}
