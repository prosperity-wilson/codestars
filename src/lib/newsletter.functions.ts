import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { normalizeNewsletterEmail } from "@/lib/newsletter-rules";

const input = z.object({ email: z.string().max(254) });

// Visitors never touch subscriber rows directly; these handlers validate and write server-side.
export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator(input.extend({ consent: z.literal(true) }))
  .handler(async ({ data }) => {
    const email = normalizeNewsletterEmail(data.email);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const now = new Date().toISOString();
    const { error } = await supabaseAdmin.from("newsletter_subscribers")
      .upsert({ email, consent_at: now, unsubscribed_at: null }, { onConflict: "email" });
    if (error) { console.error("newsletter subscribe failed", error.message); throw new Error("Subscription couldn't be saved."); }
    return { ok: true };
  });

export const unsubscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator(input)
  .handler(async ({ data }) => {
    const email = normalizeNewsletterEmail(data.email);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("newsletter_subscribers")
      .update({ unsubscribed_at: new Date().toISOString() }).eq("email", email).is("unsubscribed_at", null);
    if (error) { console.error("newsletter unsubscribe failed", error.message); throw new Error("Unsubscribe couldn't be processed."); }
    return { ok: true };
  });
