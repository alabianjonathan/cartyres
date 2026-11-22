CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
CREATE POLICY "users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

ALTER TABLE public.products
  ADD COLUMN price_status text NOT NULL DEFAULT 'unverified',
  ADD COLUMN confirmed_price integer,
  ADD COLUMN stocked_variant text,
  ADD COLUMN price_confirmed_at timestamptz,
  ADD COLUMN price_confirmed_by uuid;
ALTER TABLE public.products ADD CONSTRAINT products_price_status_chk CHECK (price_status IN ('unverified','confirmed','quote'));
ALTER TABLE public.products ADD CONSTRAINT products_confirmed_price_pos CHECK (confirmed_price IS NULL OR confirmed_price > 0);
COMMENT ON COLUMN public.products.price_min IS 'DEPRECATED for public display: legacy band; use confirmed_price / product_variants';
COMMENT ON COLUMN public.products.price_max IS 'DEPRECATED for public display: legacy band; use confirmed_price / product_variants';
GRANT UPDATE (price_status, confirmed_price, stocked_variant, price_confirmed_at, price_confirmed_by, updated_at) ON public.products TO authenticated;
CREATE POLICY "admins update product pricing" ON public.products FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  label text NOT NULL,
  price integer NOT NULL CHECK (price > 0),
  available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, label)
);
GRANT SELECT ON public.product_variants TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_variants TO authenticated;
GRANT ALL ON public.product_variants TO service_role;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read available variants" ON public.product_variants FOR SELECT TO anon, authenticated USING (available);
CREATE POLICY "admins read all variants" ON public.product_variants FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins manage variants" ON public.product_variants FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.price_audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL UNIQUE REFERENCES public.products(id) ON DELETE CASCADE,
  audit_date date NOT NULL,
  listing text NOT NULL,
  market_signal text NOT NULL,
  recommended_price integer CHECK (recommended_price IS NULL OR recommended_price > 0),
  observed_low numeric CHECK (observed_low IS NULL OR observed_low > 0),
  observed_high numeric CHECK (observed_high IS NULL OR observed_high > 0),
  sources integer NOT NULL DEFAULT 0,
  action_note text,
  imported_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.price_audits TO authenticated;
GRANT ALL ON public.price_audits TO service_role;
ALTER TABLE public.price_audits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read audits" ON public.price_audits FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.price_audit_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  source text NOT NULL,
  offer_price numeric NOT NULL CHECK (offer_price > 0),
  seller text,
  evidence_url text NOT NULL,
  imported_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, evidence_url, offer_price)
);
GRANT SELECT ON public.price_audit_offers TO authenticated;
GRANT ALL ON public.price_audit_offers TO service_role;
ALTER TABLE public.price_audit_offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read audit offers" ON public.price_audit_offers FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.price_audit_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_date date NOT NULL,
  sheet text NOT NULL,
  listing text NOT NULL,
  listing_url text,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (audit_date, sheet, listing, reason)
);
GRANT SELECT ON public.price_audit_issues TO authenticated;
GRANT ALL ON public.price_audit_issues TO service_role;
ALTER TABLE public.price_audit_issues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read audit issues" ON public.price_audit_issues FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));