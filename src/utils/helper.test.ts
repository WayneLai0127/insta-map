import { describe, expect, it } from "vitest";

import { filterPostsByInstagramAccount } from "./helper";

type Posts = Parameters<typeof filterPostsByInstagramAccount>[0];

const posts = [
  { id: 1, author: { name: "demo-a" } },
  { id: 2, author: { name: "demo-b" } },
  { id: 3, author: { name: "demo-a" } },
] as Posts;

const idsFor = (...accounts: string[]) =>
  filterPostsByInstagramAccount(posts, accounts).map((post) => post.id);

describe("filterPostsByInstagramAccount", () => {
  it("keeps the posts of one account in order", () => {
    expect(idsFor("demo-a")).toEqual([1, 3]);
  });

  it("keeps the posts of several accounts", () => {
    expect(idsFor("demo-b", "demo-a")).toEqual([1, 2, 3]);
  });

  it("matches the whole name only", () => {
    expect(idsFor("demo", "DEMO-A")).toEqual([]);
  });

  it("returns nothing when no account is selected", () => {
    expect(idsFor()).toEqual([]);
  });
});
