import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PUBLIC_CONTENT_TTL_SECONDS } from "@/lib/content-rules";
import { requireAdmin } from "@/lib/phase1-rules";

export const getAdminGalleryLinks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ ids: z.array(z.uuid()).max(100) }))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("is_admin");
    requireAdmin(!roleError && admin === true);
    if (data.ids.length === 0) return { links: {} as Record<string, string> };
    const { data: photos, error } = await context.supabase.from("gallery_photos").select("id,image_path").in("id", data.ids);
    if (error) throw new Error("Photo links couldn't be loaded.");
    const entries = await Promise.all(photos.map(async (photo) => {
      const { data: link } = await context.supabase.storage.from("gallery-photos").createSignedUrl(photo.image_path, PUBLIC_CONTENT_TTL_SECONDS);
      return link ? [photo.id, link.signedUrl] as const : null;
    }));
    return { links: Object.fromEntries(entries.filter((entry) => entry !== null)) as Record<string, string> };
  });

export const getAdminNewsAttachment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("is_admin");
    requireAdmin(!roleError && admin === true);
    const { data: article, error } = await context.supabase.from("announcements").select("attachment_path,attachment_name").eq("id", data.id).single();
    if (error || !article.attachment_path || !article.attachment_name) throw new Error("Attachment not found.");
    const { data: link, error: linkError } = await context.supabase.storage.from("news-attachments")
      .createSignedUrl(article.attachment_path, PUBLIC_CONTENT_TTL_SECONDS, { download: article.attachment_name });
    if (linkError || !link) throw new Error("Attachment couldn't be opened.");
    return { url: link.signedUrl };
  });
