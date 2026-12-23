import type { Profile } from "./celebrations";

const PAGE_SIZE = 100;
const MAX_PAGES = 5;

async function fetchJson(url: string, init: RequestInit) {
  const response = await fetch(url, { ...init, credentials: "include" });
  if (!response.ok) throw new Error(`${url} responded with ${response.status}`);
  return response.json();
}

/** Finds active users whose `field` has one of the `values`, using the session of the viewer. */
export async function searchProfiles(field: string, values: string[], signal: AbortSignal) {
  // POST requests need the CSRF token of the session.
  const { accessor } = await fetchJson("/auth/discover", {
    headers: { Accept: "application/vnd.staffbase.auth.discovery.v3+json" },
    signal,
  });

  const profiles: Profile[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const result = await fetchJson("/api/profiles/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(accessor?.csrfToken && { "X-CSRF-Token": accessor.csrfToken }),
      },
      body: JSON.stringify({ fields: { [field]: values }, status: ["activated"], limit: PAGE_SIZE, cursor }),
      signal,
    });
    profiles.push(...result.entries.map((entry: { data: Profile }) => entry.data));
    cursor = result.nextCursor;
    if (!cursor) break;
  }
  return { profiles, truncated: Boolean(cursor) };
}
