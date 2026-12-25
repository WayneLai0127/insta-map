import { existsSync } from "node:fs";

import { expect, it } from "vitest";

import { demoPosts } from "./demo-data";
import { demoAccountViews, demoPlaces } from "./demo-view";

it("shows every demo post under a demo account", () => {
  const names = demoAccountViews.map((account) => account.name);
  expect(demoPlaces).toHaveLength(demoPosts.length);
  for (const place of demoPlaces) expect(names).toContain(place.author);
});

it("only uses photos that exist", () => {
  for (const url of demoPlaces.flatMap((place) => place.imageUrls))
    expect(existsSync(`public${url}`), url).toBe(true);
});
