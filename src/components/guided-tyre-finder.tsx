import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, CarFront, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { MakeRow, SizeRow } from "@/lib/catalogue.types";
import { useStore } from "@/lib/store";
import { useMakeModels } from "@/lib/use-make-models";

type FinderData = { makes: MakeRow[]; sizes: SizeRow[] };

type Selection = {
  makeSlug: string;
  modelSlug: string;
  year: string;
  sizeSlug: string;
};

const emptySelection: Selection = { makeSlug: "", modelSlug: "", year: "", sizeSlug: "" };
const selectClass =
  "h-12 w-full rounded-md border border-input bg-background px-3 text-sm font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export function GuidedTyreFinder({ data }: { data: FinderData }) {
  const navigate = useNavigate();
  const { saveVehicle, vehicle: savedVehicle } = useStore();
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState<Selection>(() => ({
    ...emptySelection,
    makeSlug: savedVehicle?.makeSlug ?? "",
    modelSlug: savedVehicle?.modelSlug ?? "",
    year: savedVehicle?.year ?? "",
  }));
  const [error, setError] = useState("");

  const make = data.makes.find((item) => item.slug === selection.makeSlug);
  const { models, loading } = useMakeModels(selection.makeSlug);
  const model = models.find((item) => item.slug === selection.modelSlug);
  const years = useMemo(() => {
    if (!model) return [];
    const earliest = model.yearFrom ?? 1990;
    const latest = Math.min(model.yearTo ?? 2026, 2026);
    if (earliest > latest) return [];
    return Array.from({ length: latest - earliest + 1 }, (_, index) => String(latest - index));
  }, [model]);
  const sizes = model?.sizes ?? [];
  const awaitingFitment = Boolean(model && sizes.length === 0);
  const completed = [selection.makeSlug, selection.modelSlug, selection.year, selection.sizeSlug].filter(Boolean).length;

  const update = (next: Partial<Selection>) => {
    setSelection((current) => ({ ...current, ...next }));
    setError("");
  };

  const submit = () => {
    const selectedMake = data.makes.find((item) => item.slug === selection.makeSlug);
    const selectedModel = models.find((item) => item.slug === selection.modelSlug);
    const selectedSize = selectedModel?.sizes.find((item) => item.slug === selection.sizeSlug);
    const validYear = years.length === 0 || years.includes(selection.year);

    if (!selectedMake || !selectedModel || !selectedSize || !validYear) {
      setError("Complete each available step to see matching tyres.");
      return;
    }

    saveVehicle({
      makeSlug: selectedMake.slug,
      makeName: selectedMake.name,
      modelSlug: selectedModel.slug,
      modelName: selectedModel.name,
      ...(selection.year ? { year: selection.year } : {}),
    });
    setOpen(false);
    navigate({ to: "/car-tyres/$size", params: { size: selectedSize.slug } });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button type="button" className="h-10 px-3 sm:px-4" aria-label="Find tyres">
          <CarFront /> <span className="hidden sm:inline">Find tyres</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex h-full w-screen max-w-none flex-col overflow-y-auto sm:max-w-md">
        <SheetHeader className="pr-7 text-left">
          <div className="eyebrow text-primary">Guided tyre finder</div>
          <SheetTitle className="font-display text-2xl">Find tyres for your car</SheetTitle>
          <SheetDescription>Choose in order. We only show tyre sizes recorded for your selected model.</SheetDescription>
        </SheetHeader>

        <div className="mt-6 grid grid-cols-4 gap-2" aria-label={`${completed} of 4 steps complete`}>
          {["Make", "Model", "Year", "Size"].map((label, index) => (
            <div key={label}>
              <div className={`h-1 rounded-full ${index < completed ? "bg-primary" : "bg-muted"}`} />
              <div className="mt-2 text-[11px] font-semibold text-muted-foreground">{index + 1}. {label}</div>
            </div>
          ))}
        </div>

        <div className="mt-7 space-y-5">
          <FinderField number="1" label="Car make" complete={Boolean(make)}>
            <select
              aria-label="Car make"
              className={selectClass}
              value={selection.makeSlug}
              onChange={(event) => update({ makeSlug: event.target.value, modelSlug: "", year: "", sizeSlug: "" })}
            >
              <option value="">Select make</option>
              {data.makes.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select>
          </FinderField>

          <FinderField number="2" label="Car model" complete={Boolean(model)}>
            <select
              aria-label="Car model"
              className={selectClass}
              value={selection.modelSlug}
              disabled={!make || loading}
              onChange={(event) => update({ modelSlug: event.target.value, year: "", sizeSlug: "" })}
            >
              <option value="">{!make ? "Select make first" : loading ? "Loading models…" : "Select model"}</option>
              {models.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select>
          </FinderField>

          <FinderField number="3" label="Model year" complete={Boolean(selection.year)}>
            <select
              aria-label="Model year"
              className={selectClass}
              value={selection.year}
              disabled={!model || awaitingFitment}
              onChange={(event) => update({ year: event.target.value, sizeSlug: "" })}
            >
              <option value="">{!model ? "Select model first" : awaitingFitment ? "Awaiting verified fitment" : "Select year"}</option>
              {years.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
            {model && (!model.yearFrom || !model.yearTo) ? <p className="mt-2 text-xs text-muted-foreground">We use the year as shopping context. Recorded tyre sizes currently apply at model level.</p> : null}
            {awaitingFitment ? <p className="mt-2 rounded-md border border-border bg-muted/60 p-3 text-xs leading-5 text-muted-foreground">We list this model, but do not have a verified tyre size for it yet. Check the size printed on your current tyre or door-frame label.</p> : null}
          </FinderField>

          <FinderField number="4" label="Recorded tyre size" complete={Boolean(selection.sizeSlug)}>
            <select
              aria-label="Recorded tyre size"
              className={selectClass}
              value={selection.sizeSlug}
               disabled={!model || !selection.year || awaitingFitment}
              onChange={(event) => update({ sizeSlug: event.target.value })}
            >
              <option value="">{!model ? "Select model first" : !selection.year ? "Select year first" : sizes.length ? "Select tyre size" : "No recorded sizes"}</option>
              {sizes.map((size) => <option key={size.slug} value={size.slug}>{size.display_name}{size.isStandard ? " — standard" : ""}</option>)}
            </select>
          </FinderField>
        </div>

        {error ? <p role="alert" className="mt-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}

        <div className="mt-auto pt-8">
          <p className="mb-4 text-xs leading-5 text-muted-foreground">Always confirm the size on your tyre sidewall or door-frame label before ordering. Trim specifications can differ.</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="icon" onClick={() => { setSelection(emptySelection); setError(""); }} aria-label="Reset finder" title="Reset finder"><RotateCcw /></Button>
            <Button type="button" className="h-10 flex-1" onClick={submit} disabled={!model || !selection.year || !selection.sizeSlug}>Show compatible tyres <ArrowRight /></Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function FinderField({ number, label, complete, children }: { number: string; label: string; complete: boolean; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${complete ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"}`}>{complete ? <Check className="h-3.5 w-3.5" /> : number}</span>
        <span className="text-sm font-bold">{label}</span>
      </div>
      {children}
    </div>
  );
}