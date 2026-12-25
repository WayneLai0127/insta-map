import { describe, expect, it } from "vitest";

import { assertLocalDatabaseUrl } from "./seed-guard";

describe("assertLocalDatabaseUrl", () => {
  it.each([
    "mysql://root:pw@localhost:3307/insta_map",
    "mysql://root:pw@LOCALHOST/insta_map",
    "mysql://root:pw@127.0.0.1:3307/insta_map",
    "mysql://root:pw@[::1]:3307/insta_map",
  ])("accepts %s", (url) => {
    expect(assertLocalDatabaseUrl(url)).toBe(url);
  });

  it.each([
    "mysql://root:pw@db.example.com/insta_map",
    "mysql://root:pw@localhost.example.com/insta_map",
    "mysql://root:pw@127.0.0.1.example.com/insta_map",
    "mysql://localhost:3307@db.example.com/insta_map",
    "mysql://root:pw@db.example.com/insta_map?host=localhost",
    "mysql://root:pw@db.example.com/localhost",
    "mysql://root:pw@0.0.0.0/insta_map",
    "file:./db.sqlite",
  ])("refuses %s", (url) => {
    expect(() => assertLocalDatabaseUrl(url)).toThrow(/Refusing to seed/);
  });

  it.each([undefined, "", "not a url"])("refuses %j", (url) => {
    expect(() => assertLocalDatabaseUrl(url)).toThrow(/DATABASE_URL is not/);
  });

  it("keeps the password out of the error", () => {
    for (const url of ["mysql://u:hunter2@db.example.com/x", "u:hunter2@/x y"])
      expect(() => assertLocalDatabaseUrl(url)).toThrow(
        expect.not.objectContaining({
          message: expect.stringContaining("hunter2") as string,
        }) as Error,
      );
  });
});
