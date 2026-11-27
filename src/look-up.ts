import type { ExtensionLookupGroup } from "@use-stall/types";
import {
  current_base,
  get_rates,
  other_currency,
} from "./services/currency-rates.service";
import { normalize_currency_code } from "./utils";

const extension_base_path = "/extensions/currencies";

const build_converter_path = (base_currency: string, to_currency?: string): string => {
  const normalized_base = normalize_currency_code(base_currency);
  const target_currency =
    typeof to_currency === "string" && to_currency.trim().length > 0
      ? normalize_currency_code(to_currency)
      : other_currency(normalized_base);

  return `${extension_base_path}/converter?amount=1&from=${normalized_base}&to=${target_currency}`;
};

export const LOOK_UP: ExtensionLookupGroup[] = [
  {
    id: "usd-rates",
    title: "Currencies",
    description: "Organisation exchange rates against the selected base",
    data_origin: "remote",
    source: "rates",
    fetch: async ({ search_query }) => {
      const rates = get_rates(current_base());
      const query = (search_query ?? "").trim().toLowerCase();

      if (!query) return rates;

      return rates.filter((item) => {
        const currency = item.currency.toLowerCase();
        const currency_name = item.currency_name.toLowerCase();
        const symbol = item.symbol.toLowerCase();

        return (
          currency.includes(query) ||
          currency_name.includes(query) ||
          symbol.includes(query)
        );
      });
    },
    filters: [],
    sorting: {
      key: "currency",
      order: "asc",
    },
    keys: {
      id: "id",
      image: "flag",
      fallback: "./assets/icon.png",
      title: {
        value: "{{currency}}",
        format: "string",
        className: "uppercase",
      },
      description: {
        value: "{{currency_name}}",
        format: "string",
      },
      right: {
        value: "{{symbol}} {{rate}}",
        format: "none",
      },
    },
    actions: [
      {
        id: "convert-from-base",
        label: "Convert",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          const to_currency =
            typeof item?.currency === "string" ? item.currency : undefined;
          helpers.navigate(build_converter_path(current_base(), to_currency));
        },
      },
      {
        id: "open-converter",
        label: "Open Converter",
        close_on_complete: true,
        reopen_on_return: true,
        always_show: true,
        run: ({ helpers }) => {
          const normalized_base = normalize_currency_code(current_base());
          const fallback_to = other_currency(normalized_base);
          helpers.navigate(
            `${extension_base_path}/converter?amount=100&from=${normalized_base}&to=${fallback_to}`,
          );
        },
      },
      {
        id: "open-settings",
        label: "Settings",
        close_on_complete: true,
        reopen_on_return: true,
        always_show: true,
        run: ({ helpers }) => {
          helpers.navigate(`${extension_base_path}/settings`);
        },
      },
    ],
  },
];
