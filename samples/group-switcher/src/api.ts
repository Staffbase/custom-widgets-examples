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

export interface Group {
  id: string;
  type: "open" | "internal" | "conditional";
  config: { localization?: Record<string, { name: string }> };
}

export class ApiError extends Error {
  constructor(public readonly status: number) {
    super(`Request failed with status ${status}`);
  }
}

const mediaType = (name: string) => `application/vnd.staffbase.${name}+json`;

/** Same-origin request that is authenticated by the viewer's own session cookie. */
const request = async (path: string, init: RequestInit): Promise<Response> => {
  const response = await fetch(path, { ...init, credentials: "include" });
  if (!response.ok) throw new ApiError(response.status);
  return response;
};

const get = async <T>(path: string, accept: string): Promise<T> =>
  (await request(path, { headers: { Accept: mediaType(accept) } })).json();

/** Returns the signed-in user and the CSRF token that belongs to the session. */
const getViewer = async (): Promise<{ id: string; csrfToken?: string }> => {
  const { accessor } = await get<{
    accessor: { type: string; id: string; csrfToken?: string };
  }>("/auth/discover", "auth.discovery.v3");
  if (accessor.type !== "user") throw new ApiError(401);
  return accessor;
};

/** Returns null for groups that do not exist or are not visible to the viewer. */
const getGroup = async (id: string): Promise<Group | null> => {
  try {
    return await get<Group>(
      `/api/groups/${encodeURIComponent(id)}`,
      "accessors.group.v3"
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
};

/** Loads the configured groups the viewer can join or leave, and which ones they are in. */
export const loadGroups = async (groupIds: string[]) => {
  const viewer = await getViewer();
  const [memberships, ...groups] = await Promise.all([
    get<{ entries?: string[] }>(
      `/api/users/${viewer.id}/groups`,
      "accessors.user.groups.v1"
    ),
    ...groupIds.map(getGroup),
  ]);
  return {
    groups: groups.filter((group): group is Group => group?.type === "open"),
    joined: memberships.entries ?? [],
  };
};

/** Adds the viewer to the group or removes them from it. */
export const setMembership = async (groupId: string, join: boolean) => {
  const { id, csrfToken } = await getViewer();
  const type = mediaType(
    `accessors.group.members-${join ? "add" : "remove"}.v1`
  );
  await request(`/api/groups/${groupId}/members`, {
    method: "PATCH",
    headers: {
      Accept: type,
      "Content-Type": type,
      ...(csrfToken && { "X-CSRF-Token": csrfToken }),
    },
    body: JSON.stringify({ userIds: [id] }),
  });
};
