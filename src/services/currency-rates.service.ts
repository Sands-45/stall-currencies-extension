import { host } from "@use-stall/extensions/host";
import { FLAG_COUNTRT_BY_CORRENCY } from "@/constants/default";
import flags from "@/assets/flags.json";
import { useRatesStore } from "@/store/rates-store";
import type { CurrencyRateItem } from "@/types/index";
import { normalize_currency_code } from "@/utils";

const { session } = host;

const get_currency_name = (currency: string): string => {
  try {
    return (
      new Intl.DisplayNames(["en"], { type: "currency" }).of(currency) ??
      currency
    );
  } catch {
    return currency;
  }
};

const get_currency_symbol = (currency: string): string => {
  try {
    const parts = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).formatToParts(0);

    return parts.find((part) => part.type === "currency")?.value ?? currency;
  } catch {
    return currency;
  }
};

const get_currency_flag = (currency: string): string => {
  const country_code = FLAG_COUNTRT_BY_CORRENCY[currency] ?? "US";
  const flag = flags.find((f) => f.code === country_code.toLowerCase());
  return (
    flag?.flag ?? `https://flagcdn.com/w40/${country_code.toLowerCase()}.png`
  );
};

export const org_currency = (): string =>
  normalize_currency_code(session.currency());

export const org_rates = (): Record<string, number> => {
  const rates: Record<string, number> = { [org_currency()]: 1 };
  for (const [code, rate] of Object.entries(session.rates() ?? {})) {
    if (!Number.isFinite(rate) || rate <= 0) continue;
    rates[normalize_currency_code(code)] = rate;
  }
  return rates;
};

export const get_rates = (base_currency = org_currency()): CurrencyRateItem[] => {
  const rates = org_rates();
  const base = normalize_currency_code(base_currency);
  const base_rate = rates[base] ?? 1;

  return Object.entries(rates)
    .map(([currency, rate]) => ({
      id: currency,
      currency,
      currency_name: get_currency_name(currency),
      symbol: get_currency_symbol(currency),
      rate: rate / base_rate,
      flag: get_currency_flag(currency),
    }))
    .sort((a, b) => a.currency.localeCompare(b.currency));
};

export const current_base = (): string =>
  useRatesStore.getState().base_currency || org_currency();

export const other_currency = (base: string): string => {
  const codes = Object.keys(org_rates()).filter((code) => code !== base);
  return codes.find((code) => code === "USD") ?? codes[0] ?? base;
};
