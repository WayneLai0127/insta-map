import { describe, expect, it } from "vitest";

import { boundsOf, distanceKm, formatDistance, sortByDistance } from "./geo";

const taichung = { lat: 24.1477, lng: 120.6736 };
const taipei = { lat: 25.033, lng: 121.5654 };

describe("distanceKm", () => {
  it("matches a known distance both ways", () => {
    expect(distanceKm(taichung, taipei)).toBeCloseTo(133.4, 0);
    expect(distanceKm(taipei, taichung)).toBe(distanceKm(taichung, taipei));
  });

  it("is 0 for the same point and works across the date line", () => {
    expect(distanceKm(taipei, taipei)).toBe(0);
    expect(
      distanceKm({ lat: 0, lng: 179.5 }, { lat: 0, lng: -179.5 }),
    ).toBeCloseTo(111.2, 0);
  });
});

it.each([
  [0, "0 m"],
  [0.854, "850 m"],
  [0.997, "1.0 km"],
  [1.24, "1.2 km"],
  [9.96, "10 km"],
  [133.4, "133 km"],
])("formats %d km as %s", (km, text) => expect(formatDistance(km)).toBe(text));

it("sorts by distance without changing the input", () => {
  const points = [taipei, taichung];
  expect(sortByDistance(points, { lat: 24, lng: 120.6 })).toEqual([
    taichung,
    taipei,
  ]);
  expect(points).toEqual([taipei, taichung]);
});

it("finds the corners of a set of points", () => {
  expect(boundsOf([])).toBeUndefined();
  expect(boundsOf([taichung, taipei])).toEqual([
    [120.6736, 24.1477],
    [121.5654, 25.033],
  ]);
});
