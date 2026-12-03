import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SubmitForm } from "@/components/site/blocks";

const mocks = vi.hoisted(() => ({ upload: vi.fn(), insert: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  storage: { from: () => ({ upload: mocks.upload }) },
  from: () => ({ insert: mocks.insert }),
} }));

const props = {
  table: "financial_aid_applications" as const, documents: true, submitLabel: "Submit aid request",
  fields: [{ name: "email", label: "Email", type: "email" as const, required: true }],
  toRow: (values: Record<string, string>) => ({ full_name: "Isolated test", email: values["email"] ?? "", essay: "Isolated test", document_paths: ["incoming/existing/proof.pdf"] }),
};
function pdf() {
  const file = new File(["%PDF-1.4 test"], "proof.pdf", { type: "application/pdf" });
  // jsdom's Blob lacks arrayBuffer; this models the browser's real byte read.
  Object.defineProperty(file, "slice", { value: () => ({ arrayBuffer: async () => new TextEncoder().encode("%PDF-1.4").buffer }) });
  return file;
}
function submit(file: File) {
  render(<SubmitForm {...props} />);
  fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "test@example.test" } });
  fireEvent.change(screen.getByLabelText(/Supporting documents/), { target: { files: [file] } });
  fireEvent.submit(screen.getByRole("button", { name: "Submit aid request" }).closest("form") as HTMLFormElement);
}
beforeEach(() => { vi.clearAllMocks(); mocks.upload.mockResolvedValue({ error: null }); mocks.insert.mockResolvedValue({ error: null }); });
afterEach(cleanup);

describe("isolated public aid upload flow", () => {
  it("uploads a permitted PDF and stores its path together with existing paths", async () => {
    submit(pdf());
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledOnce());
    const row = mocks.insert.mock.calls[0]?.[0] as { document_paths: string[] };
    expect(row.document_paths).toHaveLength(2);
    expect(row.document_paths[0]).toBe("incoming/existing/proof.pdf");
    expect(row.document_paths[1]).toMatch(/^incoming\/[a-f0-9-]+\/proof\.pdf$/);
    expect(mocks.upload.mock.calls[0]?.[2]).toEqual({ contentType: "application/pdf", upsert: false });
  });
  it("retains successful uploaded paths when a failed application save is retried", async () => {
    mocks.insert.mockResolvedValueOnce({ error: { message: "Unavailable" } }).mockResolvedValueOnce({ error: null });
    submit(pdf());
    await screen.findByRole("alert");
    fireEvent.submit(screen.getByRole("button", { name: "Submit aid request" }).closest("form") as HTMLFormElement);
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledTimes(2));
    expect(mocks.upload).toHaveBeenCalledOnce();
    expect(mocks.insert.mock.calls[1]?.[0]).toEqual(mocks.insert.mock.calls[0]?.[0]);
  });
  it("does not save an application when a document upload fails", async () => {
    mocks.upload.mockResolvedValueOnce({ error: { message: "Unavailable" } });
    submit(pdf()); await screen.findByRole("alert");
    expect(mocks.insert).not.toHaveBeenCalled();
  });
  it("normalizes uppercase extensions and consecutive dots for safe stored paths", async () => {
    const file = pdf();
    Object.defineProperty(file, "name", { value: "Proof..PDF" });
    submit(file);
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledOnce());
    expect(mocks.upload.mock.calls[0]?.[0]).toMatch(/^incoming\/[a-f0-9-]+\/Proof\.pdf$/);
  });
  it("keeps documents added in separate selections and uploads all of them", async () => {
    render(<SubmitForm {...props} />);
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "test@example.test" } });
    const input = screen.getByLabelText(/Supporting documents/);
    const second = pdf(); Object.defineProperty(second, "name", { value: "second.pdf" });
    fireEvent.change(input, { target: { files: [pdf()] } });
    fireEvent.change(input, { target: { files: [second] } });
    fireEvent.submit(screen.getByRole("button", { name: "Submit aid request" }).closest("form") as HTMLFormElement);
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledOnce());
    expect(mocks.upload).toHaveBeenCalledTimes(2);
    expect((mocks.insert.mock.calls[0]?.[0] as { document_paths: string[] }).document_paths).toHaveLength(3);
  });
  it("rejects invalid document types before any upload or record save", async () => {
    submit(new File(["invalid"], "proof.exe", { type: "application/octet-stream" }));
    await screen.findByRole("alert");
    expect(mocks.upload).not.toHaveBeenCalled(); expect(mocks.insert).not.toHaveBeenCalled();
  });
});