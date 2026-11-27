import { other_currency } from "@/services/currency-rates.service";
import { normalize_currency_code } from "@/utils";

export const get_default_query = (
  search_params: URLSearchParams,
  base_currency: string,
): string => {
  const normalized_base = normalize_currency_code(base_currency);
  const amount_value = search_params.get("amount") ?? "200";
  const from_value = normalize_currency_code(
    search_params.get("from") ?? normalized_base,
  );
  const fallback_to = other_currency(normalized_base);
  const to_value = normalize_currency_code(search_params.get("to") ?? fallback_to);
  return `${amount_value} ${from_value} in ${to_value}`;
};
