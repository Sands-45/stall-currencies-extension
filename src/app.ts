import type { StallExtension } from "@use-stall/types";
import { LOOK_UP } from "./look-up";

const app: StallExtension = {
  pages: [
    {
      index: false,
      id: "converter",
      ui: "currency_converter",
    },
    {
      index: false,
      id: "settings",
      ui: "currency_settings",
    },
  ],
  lookup: LOOK_UP,
  handlers: {},
};

export default app;
