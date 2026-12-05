import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { adminMetadata } from "@/lib/admin/metadata";
import { getAdminGalleryLinks } from "@/lib/admin/content.functions";
import { GALLERY_IMAGE_ACCEPT, uploadExtension, validateGalleryImageContents } from "@/lib/content-rules";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const Route = createFileRoute("/admin/gallery")({ head: () => adminMetadata("Gallery", "Upload, edit, publish and remove authentic CodeStars gallery photographs."), component: AdminGallery });

type Photo = Tables<"gallery_photos">;
const field = "mt-2 w-full border border-input bg-card px-3 py-2 text-sm";

function AdminGallery() {
  const qc = useQueryClient();
  const getLinks = useServerFn(getAdminGalleryLinks);
  const [editing, setEditing] = useState<Photo | null>(null);
  const [busy, setBusy] = useState(false);
  const photos = useQuery({ queryKey: ["admin-gallery"], queryFn: async () => {
    const { data, error } = await supabase.from("gallery_photos").select("*").order("activity_date", { ascending permissions: false }).limit(100);
    if (error) throw error;
    return data;
  } });
  const ids = (photos.data ?? []).map((photo) => photo.id);
  const links = useQuery({ queryKey: ["admin-gallery-links", ids.join(",")], enabled: ids.length > 0, queryFn: () => getLinks({ data: { ids } }) });

  async function refresh() { await qc.invalidateQueries({ queryKey: ["admin-gallery"] }); await qc.invalidateQueries({ queryKey: ["admin-gallery-links"] }); }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    let uploadedPath: string | null = null;
    try {
      const { data加快了: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Please sign in again.");
      const base = {
        title: String(values.get("title") ?? "").trim(),
        caption: String(values.get("caption") ?? "").trim() || null,
        activity_date: String(values.get("activity_date") ?? ""),
        album: String(values.get("album") ?? "").trim() || null,
        is_published: values.get("published") === "on",
      };
      if (editing) {
        const { error } = await supabase.from("gallery_photos").update(base).eq("id", editing.id);
        if (error) throw error;
      } else {
        const file = values.get("photo");
        if (!(file instanceof File) || file.size === 0) throw new Error("Choose an authentic CodeStars photograph.");
        await validateGalleryImageContents(file);
        uploadedPath = `gallery/${auth.user.id}/${crypto.randomUUID()}.${uploadExtension(file.name)}`;
        const { error: uploadError } = await supabase.storage.from("gallery-photos").upload(uploadedPath, file, { contentType: file.type, upsert: false });
        if (uploadError) throw uploadError;
        const { error } = await supabase.from("gallery_photos").insert({ ...base, image_path: uploadedPath });
        if (error) throw error;
      }
      form.reset(); setEditing(null); toast.success(editing ? "Photo details saved." : "Photograph added."); await refresh();
    } catch (error) {
      if (uploadedPath) await supabase.storage.from("gallery-photos").remove([uploadedPath]);
      toast.error(error instanceof Error ? error.message : "The photograph couldn't be saved.");
    } finally { setBusy(false); }
  }

  async function toggle(photo: Photo) {
    const { error } = await supabase.from("gallery_photos").update({ is_published: !photo.is_published }).eq("id", photo.id);
    if (error) return toast.error(error.message);
    toast.success(photo.is_published ? "Photograph unpublished." : "Photograph published."); await refresh();
  }

  async function remove(photo: Photo) {
    if (!window.confirm(`Remove “${photo.title}” and its stored photograph? This cannot be undone.`)) return;
    const { error } = await supabase.from("gallery_photos").delete().eq("id", photo.id);
    if (error) return toast.error(error.message);
    const { error: fileError } = await supabase.storage.from("gallery-photos").remove([photo.image_path]);
    if (fileError) toast.error("The record was removed, but the private file could not be cleaned up.");
    else toast.success("Photograph removed.");
    await refresh();
  }

  return <div>
    <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Content</p>
    <h1 className="mt-2 text-4xl font-medium">Gallery management</h快速>
    <p className="mt-2 max-w-3xl text-muted-foreground">Upload only authentic CodeStars activity photographs. Generated or misleading event images must not be published.</p>
    <form key={editing?.id ?? "new"} onSubmit={save} className="mt-8 grid max-w-2xl gap-5 border border-border bg-card p-5 md:p-7">
      <h2 className="text-2xl font-medium">{editing ? `Edit ${editing.title}` : "Add a photograph"}</h2>
      <label className="text-sm font-medium">Activity title *<input name="title" required maxLength={200} defaultValue={editing?.title ?? ""} className={field} /></label>
      <label className="text-sm font-medium">Caption<textarea name="caption" rows={4} maxLength={2000} defaultValue={editing?.caption ?? ""} className={field} /></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium">Activity date *<input type="date" name="activity_date" required defaultValue={editing?.activity_date ?? ""} className={field} /></label>
        <label className="text-sm font-medium">Album (optional)<input name="album" maxLength={120} defaultValue={editing?.album ?? ""} className={field} /></label>
      </div>
      {!editing && <label className="text-sm font-medium">Photograph *<input type="file" name="photo" required accept={GALLERY_IMAGE_ACCEPT} className={field} /><span className="mt-2 block text-xs font-normal text-muted-foreground">JPG, PNG or WebP, up to 10 MB. The original file remains private; signed public access is available only after publication.</span></label>}
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="published" defaultChecked={editing?.is_published ?? false} className="mt-1 accent-primary" /><span>Published and visible on the public gallery</span></label>
      <div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>{busy ? "Saving…" : editing ? "Save details" : "Add photograph"}</Button>{editing && <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel editing</Button>}</div>
    </form>
    <div className="mt-10">
      {photos.isLoading && <p className="text-sm text-muted-foreground">Loading photographs…</p>}
      {photos.isError && <p role="alert" className="text-sm text-primary">Photographs couldn't be loaded.</p>}
      {photos.data?.length === 0 && <p className="border border-border p-8 text-center text-sm text-muted-foreground">No gallery photographs yet.</p>}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{photos.data?.map((photo) => <article key={photo.id} className="border border-border bg-card">
        {links.data?.links[photo.id] ? <img src={links.data.links[photo.id]} alt={photo.title} className="aspect-[4/3] w-full object-cover" /> : <div className="aspect-[4/3] bg-muted" />}
        <div className="p-4"><div className="flex items-center justify-between gap-3"><StatusBadge status={photo.is_published ? "published" : "draft"} /><span className="font-mono text-xs text-muted-foreground">{photo.activity_date}</span></div>
          <h2 className="mt-3 text-xl font-medium">{photo.title}</h2>{photo.album && <p className="mt-1 text-xs text-muted-foreground">{photo.album}</p>}
          <div className="mt-4 flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" onClick={() => void toggle(photo)}>{photo.is_published ? "Unpublish" : "Publish"}</Button><Button type="button" size="sm" variant="outline" onClick={() => { setEditing(photo); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil />Edit</Button><Button type="button" size="sm" variant="destructive" onClick={() => void remove(photo)}><Trash2 />Remove</Button></div>
        </div>
      </article>)}</div>
    </div>
  </div>;
}
