import { describe, expect, it } from "vitest";

import {
  filterPlaces,
  parseFilters,
  withFilters,
  type Filters,
} from "./filters";
import type { Place } from "./places";

const accounts = ["demo-a", "demo-b", "demo-c"];
const none: Filters = { search: "", minStars: 0, accounts: [] };

describe("parseFilters", () => {
  it("reads no filters from an empty query", () => {
    expect(parseFilters({}, accounts)).toEqual(none);
  });

  it("reads one account or several", () => {
    expect(parseFilters({ account: "demo-b" }, accounts).accounts).toEqual([
      "demo-b",
    ]);
    expect(
      parseFilters({ account: ["demo-c", "demo-a"] }, accounts).accounts,
    ).toEqual(["demo-a", "demo-c"]);
  });

  it("ignores accounts that do not exist", () => {
    expect(
      parseFilters({ account: ["nobody", "demo-a"] }, accounts).accounts,
    ).toEqual(["demo-a"]);
  });

  it.each(["", "2", "6", "4.5", "-4", "many"])("ignores stars=%s", (stars) =>
    expect(parseFilters({ stars }, accounts).minStars).toBe(0),
  );

  it("uses the first of repeated single values and trims the search", () => {
    expect(
      parseFilters({ q: [" noodle ", "x"], stars: ["4", "5"] }, accounts),
    ).toEqual({ search: "noodle", minStars: 4, accounts: [] });
  });
});

describe("withFilters", () => {
  it("round-trips through parseFilters", () => {
    const filters = {
      search: "茶 & 100%",
      minStars: 3,
      accounts: ["demo-a", "demo-b"],
    };
    expect(parseFilters(withFilters({}, filters), accounts)).toEqual(filters);
  });

  it("removes cleared filters and keeps other parameters", () => {
    const query = { q: "a", stars: "4", account: "demo-a", ref: "mail" };
    expect(withFilters(query, none)).toEqual({ ref: "mail" });
  });
});

describe("filterPlaces", () => {
  const places = [
    {
      id: 1,
      name: "Noodle House",
      review: "Broth",
      author: "demo-a",
      stars: 5,
    },
    { id: 2, name: "Coffee", review: "No NOODLES", author: "demo-b", stars: 3 },
    { id: 3, name: "ＣＡＦＥ 茶", review: "Tea", author: "demo-c", stars: 4 },
  ] as Place[];
  const idsFor = (filters: Partial<Filters>) =>
    filterPlaces(places, { ...none, ...filters }).map((place) => place.id);

  it("keeps everything without filters", () => {
    expect(idsFor({})).toEqual([1, 2, 3]);
  });

  it("searches name, review and author, whatever the case or width", () => {
    expect(idsFor({ search: "noodle" })).toEqual([1, 2]);
    expect(idsFor({ search: "DEMO-C" })).toEqual([3]);
    expect(idsFor({ search: "cafe" })).toEqual([3]);
    expect(idsFor({ search: "茶" })).toEqual([3]);
  });

  it("includes places with exactly the minimum stars", () => {
    expect(idsFor({ minStars: 4 })).toEqual([1, 3]);
  });

  it("needs every filter to match", () => {
    expect(idsFor({ accounts: ["demo-a", "demo-b"], minStars: 4 })).toEqual([
      1,
    ]);
    expect(idsFor({ search: "tea", accounts: ["demo-a"] })).toEqual([]);
  });
});
