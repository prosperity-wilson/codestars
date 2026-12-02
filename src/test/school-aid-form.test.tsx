import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FinancialAidForm } from "@/components/site/FinancialAidForm";

const mocks = vi.hoisted(() => ({ insert: vi.fn(), upload: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ insert:mocks.insert }), storage: { from: () => ({ upload:mocks.upload }) } } }));
beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.clearAllMocks(); mocks.insert.mockResolvedValue({ error:null });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("separate aid application", () => {
  it("updates multiple course selections and each assistance level immediately", () => {
    render(<FinancialAidForm />);
    fireEvent.click(screen.getByRole("checkbox", { name:/Graphic Design/ }));
    fireEvent.click(screen.getByRole("checkbox", { name:/Web Development/ }));
    expect(screen.getByTestId("aid-total").textContent).toBe("LRD 1,000");
    for (const [percent, amount] of [[20,"800"],[50,"500"],[80,"200"],[100,"0"]]) {
      fireEvent.click(screen.getByRole("radio", { name:`${percent}% assistance` }));
      expect(screen.getByTestId("aid-payment").textContent).toBe(`LRD ${amount}`);
    }
    fireEvent.click(screen.getByRole("checkbox", { name:/Web Development/ }));
    expect(screen.getByTestId("aid-total").textContent).toBe("LRD 500");
    expect(screen.getAllByRole("radio").filter((radio) => radio.getAttribute("aria-checked") === "true")).toHaveLength(1);
  });
  it("saves selected courses and requested estimate separately from the award", async () => {
    render(<FinancialAidForm />);
    for (const [label,value] of [["Full name","Local test"],["Email","test@example.test"],["Phone","123456789"],["Your financial circumstances","Local circumstances"],["Why do you want to study these courses?","Local motivation"]]) {
      if (label && value) fireEvent.change(screen.getByLabelText(new RegExp(label.replace("?","\\?"))),{target:{value}});
    }
    fireEvent.click(screen.getByRole("checkbox", { name:/Graphic Design/ }));
    fireEvent.click(screen.getByRole("radio", { name:"80% assistance" }));
    const form = screen.getByRole("button", { name:"Submit aid request" }).closest("form");
    if (!form) throw new Error("Missing form");
    fireEvent.submit(form);
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledOnce());
    expect(mocks.insert.mock.calls[0]?.[0]).toMatchObject({ selected_course_slugs:["graphic-design"], requested_assistance_percent:80, total_course_fees_lrd:500, amount_requested_lrd:400, estimated_payment_lrd:100 });
    expect(mocks.insert.mock.calls[0]?.[0]).not.toHaveProperty("amount_awarded_lrd");
  });
  it("requires at least one course before saving or uploading", async () => {
    render(<FinancialAidForm />);
    const form = screen.getByRole("button", { name:"Submit aid request" }).closest("form");
    if (!form) throw new Error("Missing form");
    fireEvent.submit(form);
    await screen.findByRole("alert");
    expect(mocks.insert).not.toHaveBeenCalled(); expect(mocks.upload).not.toHaveBeenCalled();
  });
});