CREATE OR REPLACE FUNCTION public.subscribe_newsletter(p_email text) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE normalized text := lower(btrim(p_email));
BEGIN
  IF normalized IS NULL OR length(normalized) > 254 OR normalized !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN RAISE EXCEPTION 'Enter a valid email address'; END IF;
  INSERT INTO public.newsletter_subscribers(email, consent_at, subscribed_at, unsubscribed_at)
    VALUES(normalized, now(), now(), NULL)
    ON CONFLICT (email) DO UPDATE SET consent_at = now(), unsubscribed_at = NULL, updated_at = now();
END $$;
CREATE OR REPLACE FUNCTION public.unsubscribe_newsletter(p_email text) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE normalized text := lower(btrim(p_email));
BEGIN
  IF normalized IS NULL OR length(normalized) > 254 OR normalized !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN RAISE EXCEPTION 'Enter a valid email address'; END IF;
  UPDATE public.newsletter_subscribers SET unsubscribed_at = now(), updated_at = now() WHERE email = normalized;
END $$;
GRANT INSERT (email, consent_at, subscribed_at, unsubscribed_at) ON public.newsletter_subscribers TO anon, authenticated;
GRANT UPDATE (consent_at, unsubscribed_at, updated_at) ON public.newsletter_subscribers TO anon, authenticated;
CREATE POLICY "anyone subscribes to newsletter" ON public.newsletter_subscribers FOR INSERT TO anon, authenticated
  WITH CHECK (unsubscribed_at IS NULL);
CREATE POLICY "anyone maintains newsletter subscription" ON public.newsletter_subscribers FOR UPDATE TO anon, authenticated
  USING (true) WITH CHECK (unsubscribed_at IS NULL);
CREATE POLICY "anyone unsubscribes from newsletter" ON public.newsletter_subscribers FOR UPDATE TO anon, authenticated
  USING (true) WITH CHECK (unsubscribed_at IS NOT NULL);
DROP POLICY "admin manage gallery photos" ON public.gallery_photos;
CREATE POLICY "admin insert gallery photos" ON public.gallery_photos FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "admin update gallery photos" ON public.gallery_photos FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "admin delete gallery photos" ON public.gallery_photos FOR DELETE TO authenticated USING (public.is_admin());