import { describe, expect, it } from "vitest";
import { parseFlexibleNumber, parseVnd } from "@/lib/money";

describe("parseVnd", () => {
  it("parses VN grouping with dong sign", () => {
    expect(parseVnd("1.234.567 ₫")).toBe(1234567);
    expect(parseVnd("₫1.234.567")).toBe(1234567);
    expect(parseVnd("1.234.567đ")).toBe(1234567);
    expect(parseVnd("1.234.567 VND")).toBe(1234567);
  });

  it("parses EN grouping", () => {
    expect(parseVnd("1,234,567")).toBe(1234567);
    expect(parseVnd("12,345")).toBe(12345);
  });

  it("parses VN decimal comma", () => {
    expect(parseVnd("1.234.567,89")).toBe(1234568);
    expect(parseVnd("123,45")).toBe(123);
  });

  it("parses EN decimal dot", () => {
    expect(parseVnd("1,234,567.89")).toBe(1234568);
    expect(parseVnd("1234.5")).toBe(1235);
  });

  it("single dot with 3 trailing digits is grouping", () => {
    expect(parseVnd("1.234")).toBe(1234);
    expect(parseVnd("123.456")).toBe(123456);
  });

  it("handles plain numbers and numerics", () => {
    expect(parseVnd(1234567)).toBe(1234567);
    expect(parseVnd("1234567")).toBe(1234567);
    expect(parseVnd("0")).toBe(0);
  });

  it("handles negatives and parentheses", () => {
    expect(parseVnd("-1.000")).toBe(-1000);
    expect(parseVnd("(500)")).toBe(-500);
  });

  it("returns null for junk", () => {
    expect(parseVnd("")).toBeNull();
    expect(parseVnd("--")).toBeNull();
    expect(parseVnd("abc")).toBeNull();
    expect(parseVnd(null)).toBeNull();
    expect(parseVnd(undefined)).toBeNull();
  });
});

describe("parseFlexibleNumber", () => {
  it("parses percentages stripped of sign", () => {
    expect(parseFlexibleNumber("3.5%")).toBe(3.5);
  });
  it("parses view counts with separators", () => {
    expect(parseFlexibleNumber("12.345")).toBe(12345);
    expect(parseFlexibleNumber("12,345")).toBe(12345);
  });
});
