CREATE TABLE public.vehicle_fitment_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES public.vehicle_models(id) ON DELETE CASCADE,
  size_id uuid NOT NULL REFERENCES public.tyre_sizes(id) ON DELETE RESTRICT,
  year_from integer,
  year_to integer,
  trim text,
  market text,
  axle_position text NOT NULL DEFAULT 'both',
  source_url text NOT NULL,
  source_label text NOT NULL,
  source_quote text,
  verified_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT vehicle_fitment_variants_year_order CHECK (year_from IS NULL OR year_to IS NULL OR year_from <= year_to),
  CONSTRAINT vehicle_fitment_variants_axle_position CHECK (axle_position IN ('both', 'front', 'rear', 'spare')),
  CONSTRAINT vehicle_fitment_variants_unique UNIQUE (model_id, size_id, year_from, year_to, trim, market, axle_position)
);
GRANT SELECT ON public.vehicle_fitment_variants TO anon, authenticated;
GRANT ALL ON public.vehicle_fitment_variants TO service_role;
ALTER TABLE public.vehicle_fitment_variants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read verified fitment variants" ON public.vehicle_fitment_variants FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX vehicle_fitment_variants_model_id_idx ON public.vehicle_fitment_variants(model_id);
CREATE INDEX vehicle_fitment_variants_size_id_idx ON public.vehicle_fitment_variants(size_id);