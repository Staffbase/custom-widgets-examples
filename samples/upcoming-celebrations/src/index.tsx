import type { BlockDefinition, BlockFactory } from "@staffbase/widget-sdk";
import { createRoot, type Root } from "react-dom/client";
import manifest from "../manifest.json";
import pkg from "../package.json";
import { MAX_DAYS } from "./celebrations";
import { UpcomingCelebrations, type UpcomingCelebrationsProps } from "./upcoming-celebrations";

const { attributes, tagNames } = manifest.bundles[0];

const factory: BlockFactory = (BaseBlockClass) =>
  class UpcomingCelebrationsBlock extends BaseBlockClass {
    private root: Root | null = null;

    public static get observedAttributes() {
      return attributes;
    }

    public renderBlock(container: HTMLElement) {
      this.root ??= createRoot(container);
      this.root.render(
        <UpcomingCelebrations
          {...this.parseAttributes<UpcomingCelebrationsProps>()}
          contentLanguage={this.contentLanguage}
        />,
      );
    }

    public unmountBlock() {
      this.root?.unmount();
      this.root = null;
    }
  };

const blockDefinition: BlockDefinition = {
  name: tagNames[0],
  factory,
  attributes,
  blockLevel: "block",
  label: "Upcoming Celebrations",
  configurationSchema: {
    properties: {
      birthdayfield: { type: "string", title: "Profile field ID of the birthday" },
      birthdayformat: { type: "string", title: "Birthday format", default: "YYYY-MM-DD" },
      anniversaryfield: { type: "string", title: "Profile field ID of the start date" },
      anniversaryformat: { type: "string", title: "Start date format", default: "YYYY-MM-DD" },
      days: { type: "integer", title: "Days to look ahead", default: 14, minimum: 0, maximum: MAX_DAYS },
    },
  },
};

window.defineBlock({ blockDefinition, author: pkg.author, version: pkg.version });
