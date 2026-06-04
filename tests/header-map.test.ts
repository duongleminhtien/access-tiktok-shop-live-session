import { describe, expect, it } from "vitest";
import { matchHeader, normalizeHeader } from "@/lib/parser/header-map";

describe("normalizeHeader", () => {
  it("strips diacritics and casing", () => {
    expect(normalizeHeader("Lượt xem")).toBe("luot xem");
    expect(normalizeHeader("Doanh thu")).toBe("doanh thu");
    expect(normalizeHeader("Đơn hàng")).toBe("don hang");
  });
  it("drops bracketed units", () => {
    expect(normalizeHeader("GMV (VND)")).toBe("gmv");
    expect(normalizeHeader("Doanh thu (₫)")).toBe("doanh thu");
  });
});

describe("matchHeader", () => {
  it("matches English headers", () => {
    expect(matchHeader("Views")).toBe("views");
    expect(matchHeader("GMV")).toBe("gmv_vnd");
    expect(matchHeader("SKU Orders")).toBe("orders");
    expect(matchHeader("Start time")).toBe("started_at");
    expect(matchHeader("Duration")).toBe("duration");
  });

  it("matches Vietnamese headers with diacritics", () => {
    expect(matchHeader("Lượt xem")).toBe("views");
    expect(matchHeader("Doanh thu")).toBe("gmv_vnd");
    expect(matchHeader("Đơn hàng")).toBe("orders");
    expect(matchHeader("Thời gian bắt đầu")).toBe("started_at");
    expect(matchHeader("Thời lượng")).toBe("duration");
    expect(matchHeader("Người xem")).toBe("viewers");
  });

  it("returns null for unknown headers", () => {
    expect(matchHeader("Something Weird")).toBeNull();
  });
});
