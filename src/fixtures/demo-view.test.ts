import { existsSync } from "node:fs";

import { expect, it } from "vitest";

import { demoPosts } from "./demo-data";
import { demoAccountViews, demoPlaces } from "./demo-view";

it("shows every demo post under a demo account", () => {
  const names = demoAccountViews.map((account) => account.name);
  expect(demoPlaces).toHaveLength(demoPosts.length);
  for (const place of demoPlaces) expect(names).toContain(place.author);
});

it("gives every place photos that exist", () => {
  for (const place of demoPlaces) expect(place.imageUrls).not.toHaveLength(0);
  for (const url of demoPlaces.flatMap((place) => place.imageUrls))
    expect(existsSync(`public${url}`), url).toBe(true);
});

it("lists the newest place first", () => {
  expect(demoPlaces[0]?.name).toBe("Juniper Pocket Bakery");
  expect(demoPlaces.at(-1)?.name).toBe("Quillfeather Noodle House");
});
