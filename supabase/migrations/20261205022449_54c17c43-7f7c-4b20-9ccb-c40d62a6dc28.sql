CREATE TABLE public.gallery_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  caption text,
  activity_date date NOT NULL,
  album text,
  image_path text NOT NULL UNIQUE,
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.gallery_photos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.gallery_photos TO authenticated;
GRANT ALL ON public.gallery_photos TO service_role;
ALTER TABLE public.gallery_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read published gallery photos" ON public.gallery_photos FOR SELECT TO anon, authenticated
  USING (is_published OR public.is_admin());
CREATE POLICY "admin manage gallery photos" ON public.gallery_photos FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE INDEX gallery_photos_public_order ON public.gallery_photos(activity_date DESC, id) WHERE is_published;

ALTER TABLE public.announcements
  ADD COLUMN expires_at timestamptz,
  ADD COLUMN archived_at timestamptz,
  ADD COLUMN attachment_path text,
  ADD COLUMN attachment_name text,
  ADD COLUMN newsletter_opt_in boolean NOT NULL DEFAULT false;
DROP POLICY "public read published" ON public.announcements;
CREATE POLICY "public read published" ON public.announcements FOR SELECT TO anon, authenticated
  USING (public.is_admin() OR (is_published AND published_at IS NOT NULL AND published_at <= now() AND archived_at IS NULL AND (expires_at IS NULL OR expires_at > now())));
CREATE INDEX announcements_public_order ON public.announcements(published_at DESC, id) WHERE is_published;

CREATE TABLE public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  consent_at timestamptz NOT NULL DEFAULT now(),
  subscribed_at timestamptz NOT NULL DEFAULT now(),
  unsubscribed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT newsletter_email_normalized CHECK (email = lower(btrim(email)) AND length(email) <= 254 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')
);
GRANT SELECT, UPDATE ON public.newsletter_subscribers TO authenticated;
GRANT ALL ON public.newsletter_subscribers TO service_role;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin read newsletter subscribers" ON public.newsletter_subscribers FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "admin update newsletter subscribers" ON public.newsletter_subscribers FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE INDEX newsletter_subscribers_active ON public.newsletter_subscribers(subscribed_at DESC) WHERE unsubscribed_at IS NULL;

CREATE FUNCTION public.subscribe_newsletter(p_email text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE normalized text := lower(btrim(p_email));
BEGIN
  IF normalized IS NULL OR length(normalized) > 254 OR normalized !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN
    RAISE EXCEPTION 'Enter a valid email address';
  END IF;
  INSERT INTO public.newsletter_subscribers(email, consent_at, subscribed_at, unsubscribed_at)
    VALUES(normalized, now(), now(), NULL)
    ON CONFLICT (email) DO UPDATE SET consent_at = now(), unsubscribed_at = NULL, updated_at = now();
END $$;
CREATE FUNCTION public.unsubscribe_newsletter(p_email text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE normalized text := lower(btrim(p_email));
BEGIN
  IF normalized IS NULL OR length(normalized) > 254 OR normalized !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN
    RAISE EXCEPTION 'Enter a valid email address';
  END IF;
  UPDATE public.newsletter_subscribers SET unsubscribed_at = now(), updated_at = now() WHERE email = normalized;
END $$;
REVOKE ALL ON FUNCTION public.subscribe_newsletter(text) FROM public;
REVOKE ALL ON FUNCTION public.unsubscribe_newsletter(text) FROM public;
GRANT EXECUTE ON FUNCTION public.subscribe_newsletter(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.unsubscribe_newsletter(text) TO anon, authenticated;

CREATE FUNCTION public.validate_public_content() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF new.title IS NULL OR length(btrim(new.title)) NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'Enter a title of up to 200 characters'; END IF;
  IF tg_table_name = 'gallery_photos' THEN
    IF new.caption IS NOT NULL AND length(new.caption) > 2000 THEN RAISE EXCEPTION 'Caption is too long'; END IF;
    IF new.album IS NOT NULL AND length(new.album) > 120 THEN RAISE EXCEPTION 'Album name is too long'; END IF;
    IF new.image_path !~ ('^gallery/' || auth.uid()::text || '/[a-f0-9-]{36}\.(jpg|jpeg|png|webp)$') THEN RAISE EXCEPTION 'Invalid gallery photo path'; END IF;
  ELSE
    IF new.body IS NULL OR length(btrim(new.body)) NOT BETWEEN 1 AND 20000 THEN RAISE EXCEPTION 'Enter article text of up to 20000 characters'; END IF;
    IF new.archived_at IS NOT NULL AND (new.expires_at IS NULL OR new.expires_at > new.archived_at) THEN RAISE EXCEPTION 'Only expired news can be archived'; END IF;
    IF new.is_published AND new.archived_at IS NOT NULL THEN RAISE EXCEPTION 'Archived news cannot be published'; END IF;
    IF (new.attachment_path IS NULL) <> (new.attachment_name IS NULL) THEN RAISE EXCEPTION 'Attachment path and name must be saved together'; END IF;
    IF new.attachment_path IS NOT NULL AND (new.attachment_path !~ ('^news/' || auth.uid()::text || '/[a-f0-9-]{36}\.(pdf|docx|png)$') OR length(new.attachment_name) > 200) THEN RAISE EXCEPTION 'Invalid news attachment'; END IF;
  END IF;
  IF new.is_published AND new.published_at IS NULL THEN new.published_at := now(); END IF;
  IF new.is_published AND tg_op = 'UPDATE' AND NOT old.is_published AND old.published_at IS NOT NULL THEN new.published_at := old.published_at; END IF;
  RETURN new;
END $$;
CREATE TRIGGER validate_gallery_photo BEFORE INSERT OR UPDATE ON public.gallery_photos FOR EACH ROW EXECUTE FUNCTION public.validate_public_content();
CREATE TRIGGER validate_announcement_content BEFORE INSERT OR UPDATE ON public.announcements FOR EACH ROW EXECUTE FUNCTION public.validate_public_content();
CREATE TRIGGER gallery_photos_updated BEFORE UPDATE ON public.gallery_photos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER newsletter_subscribers_updated BEFORE UPDATE ON public.newsletter_subscribers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE FUNCTION public.audit_public_content() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE content_table text := tg_table_name;
  content_id uuid := CASE WHEN tg_op = 'DELETE' THEN old.id ELSE new.id END;
  content_title text := CASE WHEN tg_op = 'DELETE' THEN old.title ELSE new.title END;
  kind text := CASE WHEN tg_table_name = 'gallery_photos' THEN 'gallery_photo' ELSE 'news' END;
  was_published boolean := CASE WHEN tg_op = 'INSERT' THEN false ELSE old.is_published END;
  now_published boolean := CASE WHEN tg_op = 'DELETE' THEN false ELSE new.is_published END;
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Administrator authorization required'; END IF;
  IF tg_op = 'INSERT' THEN
    INSERT INTO public.admin_activity(action,table_name,record_id,details) VALUES (kind || '_created',content_table,content_id,jsonb_build_object('title',content_title,'is_published',now_published));
  ELSIF tg_op = 'DELETE' THEN
    INSERT INTO public.admin_activity(action,table_name,record_id,details) VALUES (kind || '_deleted',content_table,content_id,jsonb_build_object('title',content_title));
  ELSE
    IF was_published IS DISTINCT FROM now_published THEN
      INSERT INTO public.admin_activity(action,table_name,record_id,details) VALUES (kind || CASE WHEN now_published THEN '_published' ELSE '_unpublished' END,content_table,content_id,jsonb_build_object('title',content_title));
    END IF;
    IF (to_jsonb(old) - 'updated_at' - 'is_published') IS DISTINCT FROM (to_jsonb(new) - 'updated_at' - 'is_published') THEN
      INSERT INTO public.admin_activity(action,table_name,record_id,details) VALUES (kind || '_updated',content_table,content_id,jsonb_build_object('title',content_title));
    END IF;
  END IF;
  RETURN CASE WHEN tg_op = 'DELETE' THEN old ELSE new END;
END $$;
CREATE TRIGGER audit_gallery_photos AFTER INSERT OR UPDATE OR DELETE ON public.gallery_photos FOR EACH ROW EXECUTE FUNCTION public.audit_public_content();
CREATE TRIGGER audit_announcements AFTER INSERT OR UPDATE OR DELETE ON public.announcements FOR EACH ROW EXECUTE FUNCTION public.audit_public_content();

CREATE POLICY "admins upload gallery photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'gallery-photos' AND public.is_admin() AND (storage.foldername(name))[1] = 'gallery' AND (storage.foldername(name))[2] = auth.uid()::text);
CREATE POLICY "admins update gallery photos" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'gallery-photos' AND public.is_admin()) WITH CHECK (bucket_id = 'gallery-photos' AND public.is_admin());
CREATE POLICY "admins delete gallery photos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'gallery-photos' AND public.is_admin());
CREATE POLICY "admins read gallery photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'gallery-photos' AND public.is_admin());
CREATE POLICY "public read published gallery files" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'gallery-photos' AND EXISTS (SELECT 1 FROM public.gallery_photos photo WHERE photo.image_path = name AND photo.is_published));

CREATE POLICY "admins upload news attachments" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'news-attachments' AND public.is_admin() AND (storage.foldername(name))[1] = 'news' AND (storage.foldername(name))[2] = auth.uid()::text);
CREATE POLICY "admins update news attachments" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'news-attachments' AND public.is_admin()) WITH CHECK (bucket_id = 'news-attachments' AND public.is_admin());
CREATE POLICY "admins delete news attachments" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'news-attachments' AND public.is_admin());
CREATE POLICY "admins read news attachments" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'news-attachments' AND public.is_admin());
CREATE POLICY "public read published news files" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'news-attachments' AND EXISTS (SELECT 1 FROM public.announcements article WHERE article.attachment_path = name AND article.is_published AND article.published_at IS NOT NULL AND article.published_at <= now() AND article.archived_at IS NULL AND (article.expires_at IS NULL OR article.expires_at > now())));