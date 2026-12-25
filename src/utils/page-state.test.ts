import { expect, it } from "vitest";

import { pageState } from "./page-state";

const pending = { data: undefined, isError: false };
const failed = { data: undefined, isError: true };
const loaded = { data: [], isError: false };
const stale = { data: [], isError: true };

it.each([
  ["loading", [pending, pending]],
  ["loading", [loaded, pending]],
  ["error", [failed, pending]],
  ["error", [loaded, failed]],
  ["ready", [loaded, loaded]],
  ["ready", [stale, loaded]],
] as const)("is %s for case %#", (state, queries) => {
  expect(pageState([...queries])).toBe(state);
});
