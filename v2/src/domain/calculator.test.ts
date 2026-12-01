import { describe, expect, it } from "vitest";
import { calculate } from "./calculator";
describe("calculator", () => {
  it("handles order of operations, brackets and negative numbers", () => {
    expect(calculate("2 + 3 × 4")).toBe(14);
    expect(calculate("-(4 + 2) / 3")).toBe(-2);
    expect(calculate("0.1 + 0.2")).toBe(0.3);
  });
  it("rejects invalid and executable input", () => {
    for (const input of ["1/0", "1+", "(2+3", "alert(1)", "2**3"]) expect(() => calculate(input)).toThrow();
  });
});
