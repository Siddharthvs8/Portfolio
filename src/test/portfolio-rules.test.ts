import { describe, it, expect } from "vitest";
import {
  initialContent,
  canPublishFeedback,
  submissionSchema,
  uploadAllowed,
  safeLink,
} from "@/lib/portfolio-content";
describe("Portfolio rules", () => {
  it("starts with 50,000 individuals trained", () => expect(initialContent.people).toBe(50000));
  it("starts with training delivered to 100 companies", () =>
    expect(initialContent.companies).toBe(100));
  it("requires consent even when approved", () =>
    expect(canPublishFeedback(false, "approved")).toBe(false));
  it("requires admin approval even with consent", () =>
    expect(canPublishFeedback(true, "pending")).toBe(false));
  it("allows feedback only when both approved and consented", () =>
    expect(canPublishFeedback(true, "approved")).toBe(true));
  it("keeps hidden feedback unpublished", () =>
    expect(canPublishFeedback(true, "hidden")).toBe(false));
  it("requires contact email for enquiries", () =>
    expect(
      submissionSchema.safeParse({
        kind: "enquiry",
        name: "Visitor",
        email: "",
        organization: "",
        enquiry_type: "project",
        message: "An actual project enquiry",
        consent: false,
      }).success,
    ).toBe(false));
  it("allows feedback without email", () =>
    expect(
      submissionSchema.safeParse({
        kind: "feedback",
        name: "Visitor",
        email: "",
        organization: "",
        enquiry_type: "other",
        message: "An actual learning experience",
        consent: false,
      }).success,
    ).toBe(true));
  it("rejects uploads larger than 5 MB", () =>
    expect(uploadAllowed("image/png", 5 * 1024 * 1024 + 1)).toBe(false));
  it("rejects active SVG uploads", () => expect(uploadAllowed("image/svg+xml", 100)).toBe(false));
  it("rejects executable external links", () =>
    expect(safeLink.safeParse("javascript:alert(1)").success).toBe(false));
});
