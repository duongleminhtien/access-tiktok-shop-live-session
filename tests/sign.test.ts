import { describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import { generateSign } from "@/lib/tiktok/sign";

describe("generateSign", () => {
  const appSecret = "test_secret_123";
  const path = "/analytics/202405/shop_lives/performance";

  it("matches a hand-computed known vector", () => {
    const query = { app_key: "abc", timestamp: 1717243800, page_size: 50 };
    // base = secret + path + sorted(k+v) + secret  (no body)
    const base =
      appSecret + path + "app_key" + "abc" + "page_size" + "50" + "timestamp" + "1717243800" + appSecret;
    const expected = createHmac("sha256", appSecret).update(base, "utf8").digest("hex");

    expect(generateSign({ appSecret, path, query })).toBe(expected);
  });

  it("excludes sign and access_token params, sorts keys", () => {
    const a = generateSign({
      appSecret,
      path,
      query: { b: "2", a: "1", sign: "x", access_token: "y" },
    });
    const b = generateSign({ appSecret, path, query: { a: "1", b: "2" } });
    expect(a).toBe(b);
  });

  it("includes the body when present", () => {
    const withBody = generateSign({ appSecret, path, query: { a: "1" }, body: '{"x":1}' });
    const without = generateSign({ appSecret, path, query: { a: "1" } });
    expect(withBody).not.toBe(without);
  });

  it("is deterministic", () => {
    const q = { app_key: "k", timestamp: 1700000000 };
    expect(generateSign({ appSecret, path, query: q })).toBe(generateSign({ appSecret, path, query: q }));
  });
});
