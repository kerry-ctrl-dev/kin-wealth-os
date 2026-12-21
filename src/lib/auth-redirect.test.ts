import { describe, expect, it } from "vitest";
import { safeAuthReturnPath } from "./auth-redirect";

describe("safe authentication return paths", () => {
  it("keeps valid same-origin paths and their search or hash", () => {
    expect(safeAuthReturnPath("/dashboard?tab=overview#summary")).toBe(
      "/dashboard?tab=overview#summary",
    );
  });

  it.each(["//evil.example", "/\\evil.example", "///evil.example", "https://evil.example", "\\\\evil.example"])(
    "rejects network-path or external destination %s",
    (value) => {
      expect(safeAuthReturnPath(value)).toBeUndefined();
    },
  );

  it("rejects malformed, oversized, and non-string values", () => {
    expect(safeAuthReturnPath("/\n/evil.example")).toBeUndefined();
    expect(safeAuthReturnPath(`/${"a".repeat(2048)}`)).toBeUndefined();
    expect(safeAuthReturnPath({ path: "/dashboard" })).toBeUndefined();
  });
});