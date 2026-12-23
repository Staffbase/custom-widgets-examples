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
import { createRoot, Root } from "react-dom/client";
import { BlockFactory } from "@staffbase/widget-sdk";
import { GroupSwitcher } from "./group-switcher";

const attributes = ["groupids"];

const factory: BlockFactory = (BaseBlockClass) =>
  class GroupSwitcherBlock extends BaseBlockClass {
    private root: Root | null = null;

    public static get observedAttributes(): string[] {
      return attributes;
    }

    public renderBlock(container: HTMLElement): void {
      const { groupids } = this.parseAttributes<{ groupids?: string[] }>();
      this.root ??= createRoot(container);
      this.root.render(
        <GroupSwitcher
          groupIds={groupids ?? []}
          contentLanguage={this.contentLanguage}
        />
      );
    }

    public unmountBlock(): void {
      this.root?.unmount();
      this.root = null;
    }
  };

window.defineBlock({
  blockDefinition: {
    name: "group-switcher",
    factory,
    attributes,
    blockLevel: "block",
    label: "Group Switcher",
    configurationSchema: {
      properties: {
        groupids: {
          type: "array",
          title: "Group IDs",
          description: "Open groups that viewers can join or leave themselves.",
          items: { type: "string" },
          uniqueItems: true,
        },
      },
    },
  },
  author: "Staffbase GmbH",
  version: "1.0.0",
});
