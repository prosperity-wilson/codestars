import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const builder = { middleware: () => builder, inputValidator: () => builder, handler: (fn: unknown) => fn };
  return builder;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));

import { getAidDocumentLink } from "@/lib/admin/workflows.functions";

const sign = vi.fn(); const audit = vi.fn(); const role = vi.fn(); const application = vi.fn();
const client = {
  rpc: role,
  storage: { from: () => ({ createSignedUrl: sign }) },
  from: (table: string) => table === "admin_activity" ? { insert: audit } : { select: () => ({ eq: () => ({ single: application }) }) },
};
const run = getAidDocumentLink as unknown as (input: { data: { applicationId: string; path: string; download: boolean }; context: { supabase: typeof client } }) => Promise<{ url: string }>;
const input = (download: boolean) => ({ data: { applicationId: "00000000-0000-4000-8000-000000000001", path: "incoming/a/proof.pdf", download }, context: { supabase: client } });
beforeEach(() => {
  vi.clearAllMocks(); role.mockResolvedValue({ data: true, error: null });
  application.mockResolvedValue({ data: { document_paths: ["incoming/a/proof.pdf"] }, error: null });
  sign.mockResolvedValue({ data: { signedUrl: "https://storage.example.test/signed-document" }, error: null });
  audit.mockResolvedValue({ error: null });
});

describe("isolated signed-link workflow", () => {
  it("issues a 60-second view URL only after admin and attachment verification and records the action", async () => {
    await expect(run(input(false))).resolves.toEqual({ url: "https://storage.example.test/signed-document" });
    expect(role).toHaveBeenCalledWith("is_admin");
    expect(sign).toHaveBeenCalledWith("incoming/a/proof.pdf", 60, {});
    expect(audit.mock.calls[0]?.[0]).toMatchObject({ action: "document_view_requested", table_name: "financial_aid_applications" });
  });
  it("sets attachment disposition for downloads and records the action", async () => {
    await run(input(true));
    expect(sign).toHaveBeenCalledWith("incoming/a/proof.pdf", 60, { download: true });
    expect(audit.mock.calls[0]?.[0]).toMatchObject({ action: "document_download_requested" });
  });
  it("does not sign any document for a non-admin", async () => {
    role.mockResolvedValue({ data: false, error: null });
    await expect(run(input(false))).rejects.toThrow("authorization");
    expect(application).not.toHaveBeenCalled(); expect(sign).not.toHaveBeenCalled();
  });
  it("rejects a document not attached to the application", async () => {
    application.mockResolvedValue({ data: { document_paths: ["incoming/b/proof.pdf"] }, error: null });
    await expect(run(input(false))).rejects.toThrow("not found"); expect(sign).not.toHaveBeenCalled();
  });
  it("withholds the URL when audit logging fails", async () => {
    audit.mockResolvedValue({ error: { message: "Unavailable" } });
    await expect(run(input(false))).rejects.toThrow("recorded");
  });
});