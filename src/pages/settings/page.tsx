import React from "react";
import type { RuntimeProps } from "@use-stall/types";
import { Button, Card, FancyButton, Input } from "@use-stall/ui";
import { StArrowBack } from "@use-stall/icons";
import { useNavigate } from "react-router-dom";
import { org_currency, org_rates } from "@/services/currency-rates.service";
import useRatesSelector from "@/store/rates-store";
import { normalize_currency_code } from "@/utils";
import { toast } from "sonner";

const SettingsPage = (_props: RuntimeProps) => {
  const navigate = useNavigate();
  const base_currency = useRatesSelector.use.base_currency() || org_currency();
  const currencies = React.useMemo(
    () => Object.keys(org_rates()).sort((a, b) => a.localeCompare(b)),
    [],
  );
  const set_base_currency = useRatesSelector.use.set_base_currency();

  const [input_value, set_input_value] = React.useState(base_currency);

  React.useEffect(() => {
    set_input_value(base_currency);
  }, [base_currency]);

  const handle_save = React.useCallback(() => {
    const normalized = normalize_currency_code(input_value);

    if (!normalized) {
      toast.warning("Please enter a currency code.");
      return;
    }

    if (!currencies.includes(normalized)) {
      toast.warning(
        `No rate configured for ${normalized}. Use one of: ${currencies.join(", ")}.`,
      );
      return;
    }

    set_base_currency(normalized);
  }, [currencies, input_value, set_base_currency]);

  return (
    <div className="h-full w-full overflow-y-auto p-5">
      <div className="mx-auto w-full max-w-2xl space-y-4">
        <div
          className="w-full h-fit shrink-0 flex items-center justify-between gap-2
          sticky -top-5 py-4 backdrop-blur-sm z-20"
        >
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            size="icon"
            className="text-xs size-10 shrink-0"
          >
            <StArrowBack />
          </Button>
        </div>

        <div>
          <h1 className="text-xl font-semibold">Settings</h1>
          <p className="text-muted-foreground text-sm">
            Configure default currency preferences for this extension.
          </p>
        </div>

        <Card className="p-5 space-y-4">
          <div className="space-y-1">
            <p className="text-lg font-medium">Base currency</p>
            <p className="text-sm text-muted-foreground">
              Organisation rates are shown relative to this base.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Input
              list="currency-options"
              value={input_value}
              onChange={(event) => set_input_value(event.target.value)}
              placeholder="USD"
              className="bg-main-background"
            />
            <datalist id="currency-options">
              {currencies.map((currency) => (
                <option key={currency} value={currency} />
              ))}
            </datalist>

            <div className="mt-4 flex items-center gap-2">
              <FancyButton onClick={handle_save}>Save Changes</FancyButton>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default React.memo(SettingsPage);
