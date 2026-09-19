import { useMemo } from "react";
import type { SizeRow } from "@/lib/catalogue.types";

const selectClass =
  "h-12 w-full rounded-lg border border-border bg-background px-3 text-sm font-medium outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

type Props = {
  sizes: SizeRow[];
  width: string;
  aspect: string;
  rim: string;
  onChange: (next: { width: string; aspect: string; rim: string }) => void;
};

export function SizePicker({ sizes, width, aspect, rim, onChange }: Props) {
  const widths = useMemo(
    () => [...new Set(sizes.map((size) => size.width))].sort((a, b) => a - b),
    [sizes],
  );
  const aspects = useMemo(
    () =>
      [...new Set(sizes.filter((size) => String(size.width) === width).map((size) => size.aspect_ratio))].sort(
        (a, b) => a - b,
      ),
    [sizes, width],
  );
  const rims = useMemo(
    () =>
      [
        ...new Set(
          sizes
            .filter((size) => String(size.width) === width && String(size.aspect_ratio) === aspect)
            .map((size) => size.rim_diameter),
        ),
      ].sort((a, b) => a - b),
    [sizes, width, aspect],
  );

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <select
        aria-label="Tyre width"
        className={selectClass}
        value={width}
        onChange={(event) => onChange({ width: event.target.value, aspect: "", rim: "" })}
      >
        <option value="">Width</option>
        {widths.map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>

      <select
        aria-label="Aspect ratio"
        className={selectClass}
        value={aspect}
        disabled={!width}
        onChange={(event) => onChange({ width, aspect: event.target.value, rim: "" })}
      >
        <option value="">Profile</option>
        {aspects.map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>

      <select
        aria-label="Rim diameter"
        className={selectClass}
        value={rim}
        disabled={!aspect}
        onChange={(event) => onChange({ width, aspect, rim: event.target.value })}
      >
        <option value="">Rim</option>
        {rims.map((value) => (
          <option key={value} value={value}>
            R{value}
          </option>
        ))}
      </select>
    </div>
  );
}
