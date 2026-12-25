import { describe, expect, it } from "vitest";

import { filterByAccount, toPlace, type Place } from "./places";

describe("toPlace", () => {
  it("turns the coordinate strings from the API into numbers", () => {
    expect(
      toPlace({
        id: 7,
        locationName: "Midnight Otter Grill",
        lat: "24.182",
        lng: "120.646",
        review: "Good",
        stars: 5,
        contactInfo: "0000000007",
        openingHours: "18:00-02:00",
        imageUrls: ["/a.png"],
        author: { name: "demo-a" },
      }),
    ).toEqual({
      id: 7,
      name: "Midnight Otter Grill",
      lat: 24.182,
      lng: 120.646,
      review: "Good",
      stars: 5,
      contact: "0000000007",
      openingHours: "18:00-02:00",
      imageUrls: ["/a.png"],
      author: "demo-a",
    });
  });

  it.each([
    [-1, 0],
    [0, 0],
    [5, 5],
    [99, 5],
  ])("shows %d stars as %d", (stars, shown) => {
    expect(
      toPlace({
        id: 1,
        locationName: "",
        lat: 0,
        lng: 0,
        review: "",
        stars,
        contactInfo: " ",
        openingHours: "",
        imageUrls: [],
        author: { name: "" },
      }),
    ).toMatchObject({ stars: shown, contact: "" });
  });
});

describe("filterByAccount", () => {
  const places = [
    { id: 1, author: "demo-a" },
    { id: 2, author: "demo-b" },
    { id: 3, author: "demo-a" },
  ] as Place[];
  const idsFor = (...accounts: string[]) =>
    filterByAccount(places, accounts).map((place) => place.id);

  it("keeps every place when no account is selected", () => {
    expect(idsFor()).toEqual([1, 2, 3]);
  });

  it("keeps the places of the selected accounts in order", () => {
    expect(idsFor("demo-a")).toEqual([1, 3]);
    expect(idsFor("demo-b", "demo-a")).toEqual([1, 2, 3]);
  });

  it("matches the whole name only", () => {
    expect(idsFor("demo", "DEMO-A")).toEqual([]);
  });
});
