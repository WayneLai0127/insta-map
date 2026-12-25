import { describe, expect, it } from "vitest";

import { toPlace } from "./places";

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
});
