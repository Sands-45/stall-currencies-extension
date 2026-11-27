import { createSelectors, normalize_currency_code } from "@/utils";
import { create } from "zustand";

interface RatesState {
  base_currency: string;
  set_base_currency: (currency: string) => void;
}

export const useRatesStore = create<RatesState>()((set) => ({
  base_currency: "",
  set_base_currency: (currency) => {
    const next = normalize_currency_code(currency, "");
    set((state) => ({ ...state, base_currency: next }));
  },
}));

const useRatesSelector = createSelectors(useRatesStore);

export default useRatesSelector;
