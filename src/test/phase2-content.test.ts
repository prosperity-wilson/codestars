import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { normalizeNewsletterEmail } from "@/lib/newsletter-rules";
import { validateGalleryImageContents, validateNewsAttachmentContents } from "@/lib/content-rules";

// Isolated memory database only; never production records.
const db = new PGlite();
const adminId = randomUUID();
const userId = randomUUID();
const files = readdirSync("supabase/migrations").sort();
const run = (name: string) => db.exec(readFileSync(`supabase/migrations/${name}`, "utf8"));
async function as(role: string, id = "") { await db.exec(`reset role; select set_config('request.jwt.claim.sub','${id}',false); set role ${role};`); }
const rows = async (sql: string) => (await db.query<Record<string, unknown>>(sql)).rows;

beforeAll(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create schema storage; grant usage on schema public,auth,storage to anon,authenticated,service_role;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    create table auth.users(id uuid primary key,raw_user_meta_data jsonb default '{}');
    create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text unique);
    grant select,insert,update,delete on storage.objects to anon,authenticated; alter table storage.objects enable row level security;
    create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$;`);
  for (const f of files.filter((f) => f >= "20261125001720" && f < "20261202")) await run(f);
  for (const f of files.filter((f) => f >= "20261205")) await run(f);
  await db.exec(`insert into auth.users(id) values('${adminId}'),('${userId}'); insert into public.user_roles(user_id,role) values('${adminId}','admin');`);
}, 30000);
afterAll(() => db.close());

describe("gallery", () => {
  it("hides unpublished photos publicly and logs publication", async () => {
    await as("authenticated", adminId);
    const path = `gallery/${adminId}/${randomUUID()}.jpg`;
    const [p] = await rows(`insert into public.gallery_photos(title,activity_date,image_path) values('Workshop','2026-11-01','${path}') returning id`);
    await as("anon"); expect(await rows("select id from public.gallery_photos")).toHaveLength(0);
    await as("authenticated", adminId); await db.exec(`update public.gallery_photos set is_published=true where id='${p!["id"]}'`);
    await as("anon"); expect(await rows("select id from public.gallery_photos")).toHaveLength(1);
    await as("authenticated", adminId);
    expect((await rows(`select action from public.admin_activity where record_id='${p!["id"]}'`)).map((r) => r["action"])).toEqual(expect.arrayContaining(["gallery_photo_created", "gallery_photo_published"]));
  });
  it("rejects non-admin uploads and records", async () => {
    await as("authenticated", userId);
    await expect(db.exec(`insert into public.gallery_photos(title,activity_date,image_path) values('x','2026-11-01','gallery/${userId}/${randomUUID()}.jpg')`)).rejects.toThrow();
    await expect(db.exec(`insert into storage.objects(bucket_id,name) values('gallery-photos','gallery/${userId}/a.jpg')`)).rejects.toThrow("row-level security");
  });
});

describe("news", () => {
  it("keeps drafts and expired items private, and only archives expired news", async () => {
    await as("authenticated", adminId);
    await db.exec(`insert into public.announcements(title,body) values('Draft','Body'); insert into public.announcements(title,body,is_published,expires_at) values('Old','Body',true,now()-interval '1 day'),('Live','Body',true,null)`);
    await as("anon"); expect((await rows("select title from public.announcements")).map((r) => r["title"])).toEqual(["Live"]);
    await as("authenticated", adminId);
    await expect(db.exec("update public.announcements set archived_at=now(),is_published=false where title='Live'")).rejects.toThrow("expired");
    await db.exec("update public.announcements set archived_at=now(),is_published=false where title='Old'");
    expect((await rows("select action from public.admin_activity where table_name='announcements'")).map((r) => r["action"])).toEqual(expect.arrayContaining(["news_created", "news_updated", "news_unpublished"]));
  });
});

describe("newsletter", () => {
  it("keeps one record per normalized email and hides subscribers from visitors", async () => {
    await as("postgres");
    await db.exec("insert into public.newsletter_subscribers(email) values('reader@example.test')");
    await expect(db.exec("insert into public.newsletter_subscribers(email) values('reader@example.test')")).rejects.toThrow("duplicate");
    await expect(db.exec("insert into public.newsletter_subscribers(email) values('Reader@Example.test')")).rejects.toThrow("newsletter_email_normalized");
    await as("anon");
    await expect(db.exec("select id from public.newsletter_subscribers")).rejects.toThrow("permission denied");
    await expect(db.exec("insert into public.newsletter_subscribers(email) values('x@example.test')")).rejects.toThrow("permission denied");
    await as("authenticated", userId); expect(await rows("select id from public.newsletter_subscribers")).toHaveLength(0);
    await as("authenticated", adminId); expect(await rows("select id from public.newsletter_subscribers")).toHaveLength(1);
  });
  it("normalizes and validates emails before saving", () => {
    expect(normalizeNewsletterEmail(" Reader@Example.TEST ")).toBe("reader@example.test");
    expect(() => normalizeNewsletterEmail("nope")).toThrow("valid email");
  });
});

describe("file validation", () => {
  // jsdom's Blob lacks arrayBuffer; this models the browser's real byte read.
  const f = (bytes: number[], name: string, type: string) => {
    const file = new File([new Uint8Array(bytes)], name, { type });
    Object.defineProperty(file, "slice", { value: () => ({ arrayBuffer: async () => new Uint8Array(bytes).buffer }) });
    return file;
  };
  it("accepts real PNG and rejects disguised gallery files", async () => {
    await expect(validateGalleryImageContents(f([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], "a.png", "image/png"))).resolves.toBeUndefined();
    await expect(validateGalleryImageContents(f([1, 2, 3], "a.png", "image/png"))).rejects.toThrow();
    await expect(validateGalleryImageContents(f([1], "a.gif", "image/gif"))).rejects.toThrow("JPG");
  });
  it("accepts PDF/DOCX attachments and rejects other types", async () => {
    await expect(validateNewsAttachmentContents(f([0x25, 0x50, 0x44, 0x46, 0x2d], "a.pdf", "application/pdf"))).resolves.toBeUndefined();
    await expect(validateNewsAttachmentContents(f([0x50, 0x4b, 0x03, 0x04], "a.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"))).resolves.toBeUndefined();
    await expect(validateNewsAttachmentContents(f([1], "a.exe", "application/octet-stream"))).rejects.toThrow("PDF");
  });
});
