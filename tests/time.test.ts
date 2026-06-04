import { describe, expect, it } from "vitest";
import { parseDuration, parseVnDateTime, vnHour, vnWeekdayMon0 } from "@/lib/time";

describe("parseVnDateTime", () => {
  it("treats ISO-like strings as VN local time", () => {
    const d = parseVnDateTime("2025-06-01 19:30:00")!;
    expect(d.toISOString()).toBe("2025-06-01T12:30:00.000Z"); // 19:30 VN = 12:30 UTC
  });

  it("parses DD/MM/YYYY HH:mm (VN convention)", () => {
    const d = parseVnDateTime("01/06/2025 19:30")!;
    expect(d.toISOString()).toBe("2025-06-01T12:30:00.000Z");
  });

  it("parses date-only as VN midnight", () => {
    const d = parseVnDateTime("2025-06-01")!;
    expect(d.toISOString()).toBe("2025-05-31T17:00:00.000Z");
  });

  it("respects explicit offsets", () => {
    const d = parseVnDateTime("2025-06-01T19:30:00+07:00")!;
    expect(d.toISOString()).toBe("2025-06-01T12:30:00.000Z");
  });

  it("parses HH:mm DD/MM/YYYY", () => {
    const d = parseVnDateTime("19:30 01/06/2025")!;
    expect(d.toISOString()).toBe("2025-06-01T12:30:00.000Z");
  });

  it("returns null for junk", () => {
    expect(parseVnDateTime("not a date")).toBeNull();
    expect(parseVnDateTime("")).toBeNull();
  });
});

describe("parseDuration", () => {
  it("parses unit forms", () => {
    expect(parseDuration("1h 23m 45s")).toBe(5025);
    expect(parseDuration("83m")).toBe(4980);
    expect(parseDuration("45s")).toBe(45);
  });

  it("parses Vietnamese units", () => {
    expect(parseDuration("1 giờ 23 phút 45 giây")).toBe(5025);
    expect(parseDuration("2 giờ")).toBe(7200);
    expect(parseDuration("30 phút")).toBe(1800);
  });

  it("parses colon formats", () => {
    expect(parseDuration("1:23:45")).toBe(5025);
    expect(parseDuration("23:45")).toBe(1425); // MM:SS
  });

  it("plain number = seconds", () => {
    expect(parseDuration(3600)).toBe(3600);
    expect(parseDuration("90")).toBe(90);
  });
});

describe("VN time-slot helpers", () => {
  // 2025-06-01T12:30:00Z = Sunday 19:30 VN
  const d = new Date("2025-06-01T12:30:00.000Z");
  it("vnHour", () => expect(vnHour(d)).toBe(19));
  it("vnWeekdayMon0: Sunday = 6", () => expect(vnWeekdayMon0(d)).toBe(6));
});
