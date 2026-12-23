import assert from "node:assert/strict";
import { test } from "node:test";
import { getUpcomingDates, toCelebrations } from "./celebrations";

test("continues in the next year at the end of December", () => {
  const upcoming = getUpcomingDates("YYYY-MM-DD", 3, new Date(2025, 11, 30, 23, 59));
  assert.deepEqual(upcoming.get("2020-12-30"), { date: new Date(2025, 11, 30), years: 5 });
  assert.deepEqual(upcoming.get("2020-01-02"), { date: new Date(2026, 0, 2), years: 6 });
  assert.equal(upcoming.has("2020-12-29"), false);
  assert.equal(upcoming.has("2020-01-03"), false);
  assert.equal(upcoming.has("2025-12-31"), false);
});

test("celebrates 29 February on 28 February unless it is a leap year", () => {
  const start = (year: number) => new Date(year, 1, 27);
  assert.deepEqual(getUpcomingDates("DD.MM.YYYY", 3, start(2027)).get("29.02.2000")?.date, new Date(2027, 1, 28));
  assert.deepEqual(getUpcomingDates("DD.MM.YYYY", 3, start(2028)).get("29.02.2000")?.date, new Date(2028, 1, 29));
});

test("supports dates without a year and skips missing or other values", () => {
  const upcoming = getUpcomingDates("DD.MM.", 0, new Date(2026, 4, 1));
  const profiles = [
    { internalUserId: "1", values: { firstName: "Alex", lastName: "Example", birthday: "01.05." } },
    { internalUserId: "2", values: { birthday: "01.05." } },
    { internalUserId: "3", values: { firstName: "Hidden" } },
    { internalUserId: "4" },
  ];
  assert.deepEqual(
    toCelebrations("birthday", "birthday", profiles, upcoming).map(({ name }) => name),
    ["Alex Example", "A colleague"],
  );
});
