import type { StallExtension } from "@use-stall/types";
import { LOOK_UP } from "./look-up";

const app: StallExtension = {
  pages: [
    {
      index: false,
      id: "view-collection",
      title: "View Collection",
      description: "View collection details and linked products",
      ui: "view_collection",
    },
  ],
  lookup: LOOK_UP,
};

export default app;
