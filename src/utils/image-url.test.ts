import { expect, it } from "vitest";

import { haveImageUrlsExpired, IMAGE_URL_TTL_SECONDS } from "./image-url";

it("expires image URLs exactly at their time limit", () => {
  const loadedAt = 1_000_000;
  const limit = loadedAt + IMAGE_URL_TTL_SECONDS * 1000;
  expect(haveImageUrlsExpired(loadedAt, loadedAt)).toBe(false);
  expect(haveImageUrlsExpired(loadedAt, limit - 1)).toBe(false);
  expect(haveImageUrlsExpired(loadedAt, limit)).toBe(true);
});
