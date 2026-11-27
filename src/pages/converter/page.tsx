import React from "react";
import type { RuntimeProps } from "@use-stall/types";
import { Badge, Button, Card, Input } from "@use-stall/ui";
import { StArrowBack, StArrowRightLong, StCalculator } from "@use-stall/icons";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  build_rate_map,
  convert_currency,
  format_output_amount,
  parse_conversion_query,
} from "../../utils";
import {
  get_rates,
  org_currency,
  other_currency,
} from "../../services/currency-rates.service";
import useRatesSelector from "../../store/rates-store";
import { get_default_query } from "./page.helpers";
import { ConverterIntroSection } from "./page.sections";

const ConverterPage = (_props: RuntimeProps) => {
  const [search_params] = useSearchParams();
  const navigate = useNavigate();
  const base_currency = useRatesSelector.use.base_currency() || org_currency();
  const [query_input, set_query_input] = React.useState<string>(() =>
    get_default_query(search_params, base_currency),
  );

  React.useEffect(() => {
    set_query_input(get_default_query(search_params, base_currency));
  }, [search_params, base_currency]);

  const rate_items = React.useMemo(
    () => get_rates(base_currency),
    [base_currency],
  );
  const error_message =
    rate_items.length > 1 ? null : "No exchange rates are configured for your organisation.";

  const parsed_query = React.useMemo(
    () => parse_conversion_query(query_input),
    [query_input],
  );

  const rates_by_currency = React.useMemo(
    () => build_rate_map(rate_items),
    [rate_items],
  );

  const from_currency = parsed_query?.from_currency ?? base_currency;
  const to_currency = parsed_query?.to_currency ?? other_currency(base_currency);
  const input_amount = parsed_query?.amount ?? 0;

  const from_currency_item = React.useMemo(
    () => rate_items.find((item) => item.currency === from_currency),
    [rate_items, from_currency],
  );

  const to_currency_item = React.useMemo(
    () => rate_items.find((item) => item.currency === to_currency),
    [rate_items, to_currency],
  );

  const rates_are_ready =
    rates_by_currency[from_currency] !== undefined &&
    rates_by_currency[to_currency] !== undefined;

  const converted_amount = React.useMemo(() => {
    if (!parsed_query || !rates_are_ready) return null;
    return convert_currency(
      parsed_query.amount,
      parsed_query.from_currency,
      parsed_query.to_currency,
      rates_by_currency,
    );
  }, [parsed_query, rates_are_ready, rates_by_currency]);

  const formatted_result = React.useMemo(() => {
    if (converted_amount === null) return "--";
    return format_output_amount(converted_amount, to_currency);
  }, [converted_amount, to_currency]);

  const is_query_valid = parsed_query !== null;

  return (
    <div className="h-full w-full overflow-y-auto p-5">
      <div className="mx-auto w-full max-w-2xl space-y-4">
        <div
          className="w-full h-fit shrink-0 flex items-center justify-between gap-2 sticky -top-5
               py-4 backdrop-blur-sm z-20"
        >
          <Button
            onClick={() => navigate(-1)}
            variant={"outline"}
            size={"icon"}
            className="text-xs size-10 shrink-0"
          >
            <StArrowBack />
          </Button>
        </div>

        <ConverterIntroSection is_query_valid={is_query_valid} />

        <div className="relative w-full h-12">
          <Input
            value={query_input}
            onChange={(event) => set_query_input(event.target.value)}
            placeholder="200 ZAR in USD"
            className="pr-12 h-full"
          />
          <StCalculator className="size-5 text-muted-foreground absolute right-3 top-3.5" />
        </div>

        <Card className="p-5">
          {error_message ? (
            <p className="text-sm text-destructive">{error_message}</p>
          ) : null}

          {!error_message ? (
            <React.Fragment>
              <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-3">
                <div className="flex flex-col items-center justify-center gap-1">
                  <h2 className="text-xl font-semibold">
                    {input_amount} {from_currency.toUpperCase()} in{" "}
                    {to_currency.toUpperCase()}
                  </h2>
                  <Badge
                    variant="outline"
                    className="mt-2 px-2 py-1 rounded-md bg-main-background"
                  >
                    {from_currency_item?.currency_name ?? from_currency}
                  </Badge>
                </div>

                <div className="flex flex-col items-center justify-center gap-1">
                  <StArrowRightLong className="size-6 text-foreground shrink-0" />
                  <span className="text-xs text-muted-foreground">
                    Organisation rates
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center gap-1">
                  <h2 className="text-xl font-semibold">{formatted_result}</h2>
                  <Badge
                    variant="outline"
                    className="mt-2 px-2 py-1 rounded-md bg-main-background"
                  >
                    {to_currency_item?.currency_name ?? to_currency}
                  </Badge>
                </div>
              </div>

              {!rates_are_ready && is_query_valid ? (
                <p className="mt-4 text-xs text-muted-foreground">
                  No rate configured for this currency. Available:{" "}
                  {rate_items.map((item) => item.currency).join(", ")}.
                </p>
              ) : null}
            </React.Fragment>
          ) : null}
        </Card>
      </div>
    </div>
  );
};

export default React.memo(ConverterPage);
