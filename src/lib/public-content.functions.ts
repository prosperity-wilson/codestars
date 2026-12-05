import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { PUBLIC_CONTENT_TTL_SECONDS } from "@/lib/content-rules";

function createPublicClient(url: string, key: string) {
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}

export const getPublishedGallery = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
  const { data, error } = await supabase.from("gallery_photos")
    .select("id,title,caption,activity_date,album,image_path,is_published,published_at,created_at,updated_at")
    .eq("is_published", true).order("activity_date", { ascending: false }).limit(100);
  if (error) throw new Error("Gallery photos couldn't be loaded.");
  const photos = await Promise.all(data.map(async (photo) => {
    const { data: link } = await supabase.storage.from("gallery-photos").createSignedUrl(photo.image_path, PUBLIC_CONTENT_TTL_SECONDS);
    return link ? { ...photo, url: link.signedUrl } : null;
  }));
  return photos.filter((photo) => photo !== null);
});

export const getPublishedNews = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
  const now = new Date().toISOString();
  const { data, error } = await supabase.from("announcements")
    .select("id,title,body,published_at,expires_at,attachment_path,attachment_name")
    .eq("is_published", true).is("archived_at", null).lte("published_at", now)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order("published_at", { ascending: false }).limit(100);
  if (error) throw new Error("News couldn't be loaded.");
  return data.map(({ attachment_path, attachment_name, ...article }) => ({
    ...article,
    attachment: attachment_path && attachment_name ? { name: attachment_name } : null,
  }));
});

export const getPublishedNewsAttachment = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => {
    const supabase = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const now = new Date().toISOString();
    const { data: article, error } = await supabase.from("announcements")
      .select("attachment_path,attachment_name").eq("id", data.id)
      .eq("is_published", true).is("archived_at", null).lte("published_at", now)
      .or(`expires_at.is.null,expires_at.gt.${now}`).maybeSingle();
    if (error || !article?.attachment_path || !article.attachment_name) throw new Error("This attachment is unavailable.");
    const { data: link, error: linkError } = await supabase.storage.from("news-attachments")
      .createSignedUrl(article.attachment_path, PUBLIC_CONTENT_TTL_SECONDS, { download: article.attachment_name });
    if (linkError || !link) throw new Error("This attachment is unavailable.");
    return { url: link.signedUrl };
  });
