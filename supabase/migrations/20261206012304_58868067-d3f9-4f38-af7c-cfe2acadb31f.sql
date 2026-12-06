DROP POLICY "anyone subscribes to newsletter" ON public.newsletter_subscribers;
DROP POLICY "newsletter subscription timestamps" ON public.newsletter_subscribers;
REVOKE INSERT, UPDATE ON public.newsletter_subscribers FROM anon, authenticated;
DROP FUNCTION public.subscribe_newsletter(text);
DROP FUNCTION public.unsubscribe_newsletter(text);