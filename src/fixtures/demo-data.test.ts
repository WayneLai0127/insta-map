import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { demoAccounts, demoPosts } from "./demo-data";

const schema = readFileSync("prisma/schema.prisma", "utf8");

/** Max length of each String column; Prisma maps a bare String to VARCHAR(191). */
const stringLimits = (model: string) => {
  const body = new RegExp(`model ${model} \\{([^}]*)\\}`).exec(schema)?.[1];
  if (!body) throw new Error(`model ${model} not found`);
  return [
    ...body.matchAll(/^\s*(\w+)\s+String\b(?:.*@db\.VarChar\((\d+)\))?/gm),
  ].map(([, column, limit]) => [column!, Number(limit ?? 191)] as const);
};

describe.each([
  { model: "InstagramAccount", rows: demoAccounts, columns: 2 },
  { model: "Post", rows: demoPosts, columns: 4 },
])("$model fixtures", ({ model, rows, columns }) => {
  const limits = stringLimits(model);

  it("fit the string columns", () => {
    expect(limits).toHaveLength(columns);
    for (const row of rows)
      for (const [column, limit] of limits) {
        const value = (row as Record<string, unknown>)[column];
        expect(value, `${column} of #${row.id}`).toBeTypeOf("string");
        expect((value as string).length).toBeLessThanOrEqual(limit);
      }
  });

  it("have unique ids", () => {
    expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length);
  });
});

describe("demo data", () => {
  it("has unique account names that Instagram would reject", () => {
    const names = demoAccounts.map((account) => account.name);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) expect(name).toMatch(/^demo-/);
  });

  it("has posts that belong to a known account", () => {
    const ids = demoAccounts.map((account) => account.id);
    for (const post of demoPosts) expect(ids).toContain(post.instagramId);
  });

  it("has valid coordinates, stars and dates", () => {
    for (const post of demoPosts) {
      for (const [value, max] of [
        [post.lat, 90],
        [post.lng, 180],
      ] as const) {
        expect(Math.abs(value)).toBeLessThanOrEqual(max);
        expect(Number(value.toFixed(6))).toBe(value);
      }
      expect([1, 2, 3, 4, 5]).toContain(post.stars);
      expect(new Date(post.createdAt).toISOString()).toBe(post.createdAt);
    }
  });
});
