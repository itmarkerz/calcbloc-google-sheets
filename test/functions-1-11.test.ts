import { describe, expect, it } from "vitest";
import { CALCBLOC_NET } from "../src/functions";
import { requests, setup } from "./helpers";

// API 1.11: /countries lists calculation_years, the years a country's calculator can use (2027 and 2026 from 1 January 2027).
describe("calculation years (API 1.11)", () => {
  const calcUrls = (env: ReturnType<typeof setup>) => env.gas.fetch.calls.map((c: { url: string }) => c.url).filter((u: string) => u.includes("/net-salary"));

  it("sends a year the calculator has, and no year when none is given", () => {
    const env = setup({ calculationYears: { poland: ["2027", "2026"] } });
    expect(typeof CALCBLOC_NET("poland", 120000, "", 2027)).toBe("number");
    expect(typeof CALCBLOC_NET("poland", 120000, "", "2026")).toBe("number");
    expect(typeof CALCBLOC_NET("poland", 120000)).toBe("number");
    const urls = calcUrls(env);
    expect(urls).toHaveLength(3);
    expect(urls[0]).toContain("year=2027");
    expect(urls[1]).toContain("year=2026");
    expect(urls[2]).not.toContain("year=");
  });

  it("names the calculation years for any other year, without a calculation request", () => {
    const env = setup({ calculationYears: { poland: ["2027", "2026"] } });
    expect(() => CALCBLOC_NET("poland", 120000, "", "2025")).toThrow(/tax years 2027, 2026/);
    expect(requests(env.api, "net-salary")).toBe(0);
  });
});
