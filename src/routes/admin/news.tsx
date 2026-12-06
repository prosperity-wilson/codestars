import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Download, Pencil } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { adminMetadata } from "@/lib/admin/metadata";
import { getAdminNewsAttachment } from "@/lib/admin/content.functions";
import { NEWS_ATTACHMENT_ACCEPT, uploadExtension, validateNewsAttachmentContents } from "@/lib/content-rules";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const Route = createFileRoute("/admin/news")({ head: () => adminMetadata("News", "Create, edit, publish, expire and archive CodeStars news and attachments."), component: AdminNews });

type Article = Tables<"announcements">;
const field = "mt-2 w-full border border-input bg-card px-3 py-2 text-sm";

function localInputDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function articleStatus(article: Article) {
  if (article.archived_at) return "archived";
  if (article.expires_at && new Date(article.expires_at).getTime() <= Date.now()) return "expired";
  return article.is_published ? "published" : "draft";
}

function AdminNews() {
  const qc = useQueryClient();
  const getAttachment = useServerFn(getAdminNewsAttachment);
  const [editing, setEditing] = useState<Article | null>(null);
  const [busy, setBusy] = useState(false);
  const news = useQuery({ queryKey: ["admin-news"], queryFn: async () => {
    const { data, error } = await supabase.from("announcements").select("*").order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    return data;
  } });
  async function refresh() { await qc.invalidateQueries({ queryKey: ["admin-news"] }); await qc.invalidateQueries({ queryKey: ["admin"] }); }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    let uploadedPath: string | null = null;
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Please sign in again.");
      const expiry = String(values.get("expires_at") ?? "");
      const patch = {
        title: String(values.get("title") ?? "").trim(),
        body: String(values.get("body") ?? "").trim(),
        expires_at: expiry ? new Date(expiry).toISOString() : null,
        is_published: values.get("published") === "on",
        newsletter_opt_in: values.get("newsletter") === "on",
      };
      const file = values.get("attachment");
      let attachment: { attachment_path: string; attachment_name: string } | null = null;
      if (file instanceof File && file.size > 0) {
        await validateNewsAttachmentContents(file);
        uploadedPath = `news/${auth.user.id}/${crypto.randomUUID()}.${uploadExtension(file.name)}`;
        const { error } = await supabase.storage.from("news-attachments").upload(uploadedPath, file, { contentType: file.type, upsert: false });
        if (error) throw error;
        attachment = { attachment_path: uploadedPath, attachment_name: file.name.slice(0, 200) };
      }
      const oldPath = editing?.attachment_path;
      if (editing) {
        const { error } = await supabase.from("announcements").update({ ...patch, ...attachment }).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("announcements").insert({ ...patch, ...attachment });
        if (error) throw error;
      }
      if (attachment && oldPath && oldPath !== attachment.attachment_path) await supabase.storage.from("news-attachments").remove([oldPath]);
      form.reset(); setEditing(null); toast.success(editing ? "News saved." : "News created."); await refresh();
    } catch (error) {
      if (uploadedPath) await supabase.storage.from("news-attachments").remove([uploadedPath]);
      toast.error(error instanceof Error ? error.message : "News couldn't be saved.");
    } finally { setBusy(false); }
  }

  async function toggle(article: Article) {
    const { error } = await supabase.from("announcements").update({ is_published: !article.is_published }).eq("id", article.id);
    if (error) { toast.error(error.message); return; }
    toast.success(article.is_published ? "News unpublished." : "News published."); await refresh();
  }

  async function archive(article: Article) {
    const { error } = await supabase.from("announcements").update({ is_published: false, archived_at: new Date().toISOString() }).eq("id", article.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Expired news archived."); await refresh();
  }

  async function download(id: string) {
    try { const { url } = await getAttachment({ data: { id } }); window.location.assign(url); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Attachment unavailable."); }
  }

  return <div>
    <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Content</p>
    <h1 className="mt-2 text-4xl font-medium">News management</h1>
    <p className="mt-2 max-w-3xl text-muted-foreground">Create drafts, publish official updates, attach resources and archive expired announcements. Every change is recorded in the activity log.</p>
    <form key={editing?.id ?? "new"} onSubmit={save} className="mt-8 grid max-w-3xl gap-5 border border-border bg-card p-5 md:p-7">
      <h2 className="text-2xl font-medium">{editing ? `Edit ${editing.title}` : "Create news"}</h2>
      <label className="text-sm font-medium">Title *<input name="title" required maxLength={200} defaultValue={editing?.title ?? ""} className={field} /></label>
      <label className="text-sm font-medium">Full article or caption *<textarea name="body" required maxLength={20000} rows={8} defaultValue={editing?.body ?? ""} className={field} /></label>
      <label className="text-sm font-medium">Optional expiry date and time<input type="datetime-local" name="expires_at" defaultValue={localInputDate(editing?.expires_at ?? null)} className={field} /><span className="mt-2 block text-xs font-normal text-muted-foreground">Expired items disappear publicly. Return to the list to archive them.</span></label>
      <label className="text-sm font-medium">Downloadable attachment{editing?.attachment_name && <span className="font-normal text-muted-foreground"> — current: {editing.attachment_name}</span>}<input type="file" name="attachment" accept={NEWS_ATTACHMENT_ACCEPT} className={field} /><span className="mt-2 block text-xs font-normal text-muted-foreground">PDF, DOCX or PNG, up to 10 MB. Selecting a file while editing replaces the current attachment.</span></label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="published" defaultChecked={editing?.is_published ?? false} disabled={!!editing?.archived_at} className="mt-1 accent-primary" /><span>Published and publicly visible until any expiry</span></label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="newsletter" defaultChecked={editing?.newsletter_opt_in ?? false} className="mt-1 accent-primary" /><span>Include this item in future newsletter distribution. <strong>No email is sent now:</strong> a marketing email provider is not configured.</span></label>
      <div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>{busy ? "Saving…" : editing ? "Save news" : "Create news"}</Button>{editing && <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel editing</Button>}</div>
    </form>
    <div className="mt-10 grid gap-px border border-border bg-border">
      {news.isLoading && <p className="bg-background p-6 text-sm text-muted-foreground">Loading news…</p>}
      {news.isError && <p role="alert" className="bg-background p-6 text-sm text-primary">News couldn't be loaded.</p>}
      {news.data?.length === 0 && <p className="bg-background p-8 text-center text-sm text-muted-foreground">No news records yet.</p>}
      {news.data?.map((article) => <article key={article.id} className="bg-background p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><StatusBadge status={articleStatus(article)} /><span className="font-mono text-xs text-muted-foreground">{article.published_at ? `Published ${new Date(article.published_at).toLocaleDateString()}` : "Not published"}</span></div>
        <h2 className="mt-3 text-2xl font-medium">{article.title}</h2><p className="mt-2 line-clamp-3 max-w-3xl whitespace-pre-wrap text-sm text-muted-foreground">{article.body}</p>
        {article.expires_at && <p className="mt-3 text-xs text-muted-foreground">Expires {new Date(article.expires_at).toLocaleString()}</p>}
        {article.newsletter_opt_in && <p className="mt-2 text-xs text-primary">Selected for future newsletter distribution — not sent.</p>}
        <div className="mt-5 flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" onClick={() => { setEditing(article); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil />Edit</Button>{!article.archived_at && <Button type="button" size="sm" variant="outline" onClick={() => void toggle(article)}>{article.is_published ? "Unpublish" : "Publish"}</Button>}{article.attachment_path && <Button type="button" size="sm" variant="outline" onClick={() => void download(article.id)}><Download />Attachment</Button>}{articleStatus(article) === "expired" && <Button type="button" size="sm" variant="secondary" onClick={() => void archive(article)}>Archive expired</Button>}</div>
      </article>)}
    </div>
  </div>;
}
