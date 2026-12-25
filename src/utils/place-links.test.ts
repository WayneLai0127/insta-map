import { describe, expect, it } from "vitest";

import { directionsUrl, phoneUrl } from "./place-links";

it("builds a directions link to the coordinates", () => {
  const url = new URL(directionsUrl({ lat: 24.137, lng: -120.686 }));
  expect(url.origin + url.pathname).toBe("https://www.google.com/maps/dir/");
  expect(url.searchParams.get("destination")).toBe("24.137,-120.686");
});

describe("phoneUrl", () => {
  it.each([
    ["0422334455", "tel:0422334455"],
    ["04-2233445", "tel:042233445"],
    ["+886412345", "tel:+886412345"],
  ])("links %s", (contact, url) => expect(phoneUrl(contact)).toBe(url));

  it.each([
    "",
    "@handle",
    "DM me",
    "123456",
    "100-200",
    "       ",
    "call 04223",
  ])("does not link %j", (contact) =>
    expect(phoneUrl(contact)).toBeUndefined(),
  );
});
