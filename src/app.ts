import type { StallExtension } from "@use-stall/types";
import { LOOK_UP } from "./look-up";

const app: StallExtension = {
  pages: [
    {
      index: false,
      id: "converter",
      title: "Currency Converter",
      description: "Convert one currency into another using organisation exchange rates",
      ui: "currency_converter",
    },
    {
      index: false,
      id: "settings",
      title: "Settings",
      description: "Configure the base currency",
      ui: "currency_settings",
    },
  ],
  lookup: LOOK_UP,
};

export default app;
