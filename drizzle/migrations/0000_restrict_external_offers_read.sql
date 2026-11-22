DROP POLICY IF EXISTS "public read external tyre offers" ON public.external_tyre_offers;
CREATE POLICY "public read priced external tyre offers" ON public.external_tyre_offers
  FOR SELECT TO anon, authenticated
  USING (price_ngn IS NOT NULL AND price_ngn > 0 AND checked_at > now() - interval '1 year');
REVOKE SELECT ON public.external_tyre_offers FROM anon, authenticated;
GRANT SELECT (id, size_id, name, brand_name, seller_name, price_ngn, availability, checked_at) ON public.external_tyre_offers TO anon, authenticated;