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

import React, { ReactElement, useEffect, useState } from "react";
import { ApiError, Group, loadGroups, setMembership } from "./api";

export interface GroupSwitcherProps {
  groupIds: string[];
  contentLanguage: string;
}

const errorMessage = (error: unknown): string =>
  error instanceof ApiError && [401, 403, 404].includes(error.status)
    ? "You are not allowed to view or change these groups."
    : "Something went wrong. Please try again later.";

const groupName = ({ id, config }: Group, language: string): string => {
  const names = config.localization ?? {};
  return (names[language] ?? Object.values(names)[0])?.name ?? id;
};

export const GroupSwitcher = ({
  groupIds,
  contentLanguage,
}: GroupSwitcherProps): ReactElement => {
  const [groups, setGroups] = useState<Group[]>();
  const [joined, setJoined] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let outdated = false;
    setGroups(undefined);
    setError(undefined);
    loadGroups(groupIds).then(
      (result) => {
        if (outdated) return;
        setGroups(result.groups);
        setJoined(result.joined);
      },
      (reason) => {
        if (!outdated) setError(errorMessage(reason));
      }
    );
    return () => {
      outdated = true;
    };
  }, [JSON.stringify(groupIds)]);

  const toggle = async (id: string, join: boolean) => {
    setPending(true);
    setError(undefined);
    try {
      await setMembership(id, join);
      setJoined((ids) => (join ? [...ids, id] : ids.filter((it) => it !== id)));
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setPending(false);
    }
  };

  return (
    <div>
      {error && <p role="alert">{error}</p>}
      {!groups && !error && <p role="status">Loading groups…</p>}
      {groups?.length === 0 && <p>There are no groups you can join.</p>}
      {groups?.map((group) => (
        <label key={group.id} style={{ display: "block", padding: "8px 0" }}>
          <input
            type="checkbox"
            checked={joined.includes(group.id)}
            disabled={pending}
            onChange={(event) => toggle(group.id, event.target.checked)}
          />{" "}
          {groupName(group, contentLanguage)}
        </label>
      ))}
    </div>
  );
};
