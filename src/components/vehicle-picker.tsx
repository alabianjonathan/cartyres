import type { MakeRow } from "@/lib/catalogue.types";
import { useMakeModels } from "@/lib/use-make-models";

type Props = {
  makes: MakeRow[];
  makeSlug: string;
  modelSlug: string;
  year?: string | undefined;
  onChange: (next: { makeSlug: string; modelSlug: string; year?: string | undefined }) => void;
  withYear?: boolean;
};

const YEARS = Array.from({ length: 26 }, (_, index) => String(2025 - index));

const selectClass =
  "h-12 w-full rounded-lg border border-border bg-background px-3 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function VehiclePicker({ makes, makeSlug, modelSlug, year, onChange, withYear = true }: Props) {
  const { models, loading, error } = useMakeModels(makeSlug);

  return (
    <div className={`grid gap-3 ${withYear ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      <label className="block">
        <span className="sr-only">Make</span>
        <select
          className={selectClass}
          value={makeSlug}
          onChange={(event) => onChange({ makeSlug: event.target.value, modelSlug: "", year: "" })}
        >
          <option value="">Select make</option>
          {makes.map((make) => (
            <option key={make.slug} value={make.slug}>
              {make.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="sr-only">Model</span>
        <select
          className={selectClass}
          value={models.some((model) => model.slug === modelSlug) ? modelSlug : ""}
          disabled={!makeSlug || loading}
          onChange={(event) => onChange({ makeSlug, modelSlug: event.target.value, year })}
        >
          <option value="">{!makeSlug ? "Select make first" : loading ? "Loading models…" : error ? "Could not load models — choose make again" : "Select model"}</option>
          {models.map((model) => (
            <option key={model.slug} value={model.slug}>
              {model.name}
            </option>
          ))}
        </select>
      </label>

      {withYear ? (
        <label className="block">
          <span className="sr-only">Year</span>
          <select
            className={selectClass}
            value={year ?? ""}
            onChange={(event) => onChange({ makeSlug, modelSlug, year: event.target.value })}
          >
            <option value="">Year (optional)</option>
            {YEARS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </div>
  );
}
