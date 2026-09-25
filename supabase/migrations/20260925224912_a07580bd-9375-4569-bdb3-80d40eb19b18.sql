CREATE TABLE public.external_tyre_offers (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), size_id uuid NOT NULL REFERENCES public.tyre_sizes(id) ON DELETE CASCADE, name text NOT NULL, brand_name text NOT NULL, seller_name text NOT NULL, source_url text NOT NULL UNIQUE, price_ngn numeric(12,2), availability text NOT NULL DEFAULT 'unknown' CHECK (availability IN ('available','out_of_stock','unknown')), checked_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.external_tyre_offers TO anon, authenticated;
GRANT ALL ON public.external_tyre_offers TO service_role;
ALTER TABLE public.external_tyre_offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read external tyre offers" ON public.external_tyre_offers FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX external_tyre_offers_size_id_idx ON public.external_tyre_offers(size_id);
CREATE OR REPLACE FUNCTION public.touch_external_tyre_offers_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END $$;
CREATE TRIGGER touch_external_tyre_offers_updated_at BEFORE UPDATE ON public.external_tyre_offers FOR EACH ROW EXECUTE FUNCTION public.touch_external_tyre_offers_updated_at();