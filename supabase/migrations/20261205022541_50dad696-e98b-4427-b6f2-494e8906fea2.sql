REVOKE UPDATE ON public.newsletter_subscribers FROM anon, authenticated;
GRANT UPDATE (consent_at, unsubscribed_at, updated_at) ON public.newsletter_subscribers TO anon, authenticated;
DROP POLICY "admin update newsletter subscribers" ON public.newsletter_subscribers;
DROP POLICY "anyone maintains newsletter subscription" ON public.newsletter_subscribers;
DROP POLICY "anyone unsubscribes from newsletter" ON public.newsletter_subscribers;
CREATE POLICY "newsletter subscription timestamps" ON public.newsletter_subscribers FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);