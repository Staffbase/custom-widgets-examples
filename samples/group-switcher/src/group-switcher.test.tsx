/*!
 * Copyright 2026, Staffbase GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { GroupSwitcher } from "./group-switcher";

const group = (id: string, type: string) => ({
  id,
  type,
  config: { localization: { en_US: { name: `Group ${id}` } } },
});

const responses: Record<string, unknown> = {
  "/auth/discover": {
    accessor: { type: "user", id: "user1", csrfToken: "csrf1" },
  },
  "/api/users/user1/groups": { entries: ["a"] },
  "/api/groups/a": group("a", "open"),
  "/api/groups/b": group("b", "open"),
  "/api/groups/c": group("c", "conditional"),
};

const fetchMock = jest.fn();

const mockFetch = (failures: Record<string, number> = {}) =>
  fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
    const known = url in responses || init.method === "PATCH";
    const status = failures[url] ?? (known ? 200 : 404);
    return { ok: status === 200, status, json: async () => responses[url] };
  });

const renderWidget = (groupIds: string[]) =>
  render(<GroupSwitcher groupIds={groupIds} contentLanguage="en_US" />);

const checkbox = (name: string) =>
  screen.findByRole<HTMLInputElement>("checkbox", { name });

beforeEach(() => {
  fetchMock.mockReset();
  window.fetch = fetchMock;
});

it("lets the viewer join and leave only the visible open groups", async () => {
  mockFetch();
  renderWidget(["a", "b", "c", "hidden"]);
  expect(screen.getByRole("status")).toBeTruthy();

  expect((await checkbox("Group a")).checked).toBe(true);
  expect((await checkbox("Group b")).checked).toBe(false);
  expect(screen.getAllByRole("checkbox")).toHaveLength(2);

  fireEvent.click(await checkbox("Group b"));
  await waitFor(async () =>
    expect((await checkbox("Group b")).checked).toBe(true)
  );
  const type = "application/vnd.staffbase.accessors.group.members-add.v1+json";
  expect(fetchMock).toHaveBeenLastCalledWith("/api/groups/b/members", {
    method: "PATCH",
    credentials: "include",
    headers: { Accept: type, "Content-Type": type, "X-CSRF-Token": "csrf1" },
    body: JSON.stringify({ userIds: ["user1"] }),
  });

  fireEvent.click(await checkbox("Group a"));
  await waitFor(async () =>
    expect((await checkbox("Group a")).checked).toBe(false)
  );
  expect(fetchMock.mock.lastCall[1].headers["Content-Type"]).toContain(
    "members-remove.v1"
  );
});

it("shows an empty state", async () => {
  mockFetch();
  renderWidget(["hidden"]);
  expect(await screen.findByText(/no groups you can join/)).toBeTruthy();
});

it.each([
  [403, /not allowed/],
  [500, /went wrong/],
])("keeps the list and explains a failed change (%s)", async (status, text) => {
  mockFetch({ "/api/groups/b/members": status });
  renderWidget(["b"]);
  fireEvent.click(await checkbox("Group b"));
  expect((await screen.findByRole("alert")).textContent).toMatch(text);
  expect((await checkbox("Group b")).checked).toBe(false);
});

it("shows an error when loading fails", async () => {
  mockFetch({ "/auth/discover": 500 });
  renderWidget(["a"]);
  expect((await screen.findByRole("alert")).textContent).toMatch(/went wrong/);
});
