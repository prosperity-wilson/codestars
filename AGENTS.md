<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Site chrome (Header/Footer) and shared page blocks live in src/components/site; pages compose them so every route stays visually consistent.
- Public forms use SubmitForm, which inserts into Supabase without reading back; RLS lets visitors insert only with default status, and only admins (user_roles + is_admin()) can read or change submissions.
- Admin area lives under src/routes/admin (ssr:false gate checks is_admin() RPC) with login at /admin/login; it reads/writes through the browser Supabase client so RLS stays the real authorization, and logs actions to admin_activity. Root layout hides public Header/Footer on /admin paths.
- Critical aid saves, private document signing, and promotion publication use authenticated server functions with the caller's RLS client and is_admin() verification; no privileged client is needed.
- Publication uses a submission-scoped transaction and unique index; database triggers audit aid and promotion mutations atomically so failures cannot leave unaudited changes.
- Aid uploads use the existing insert-only incoming folder and reuse completed upload paths on retry; signed document access checks attachment membership before issuing expiring links.
- Database workflow tests run in isolated PostgreSQL-compatible memory databases, never with fabricated records in production.

- School catalogue and calculator share src/lib/school.ts; the aid insert trigger independently enforces the approved fee and levels, so direct API writes cannot forge request totals. Update both fee definitions together when approved fees change.
- FinancialAidForm composes SubmitForm and its existing private upload/retry workflow; request snapshots are immutable, while existing administrator award/status/notes updates remain audited.
- Site photos are AI-generated illustrations labelled "Illustrative image(s)"; replace with real CodeStars photos when supplied. Motion uses rise/slow-zoom utilities in styles.css and is disabled under prefers-reduced-motion.
- Gallery photos and news attachments live in private buckets; visitors get short-lived signed links only via server functions that re-check publication/expiry. Content changes are audited by database triggers on gallery_photos/announcements.
- Newsletter subscribe/unsubscribe run in server functions with the service-role client; visitors have no table grants. No email provider is configured, so the UI must never claim newsletters were sent.
