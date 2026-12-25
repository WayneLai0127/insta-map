import { expect, it } from "vitest";

import { pageState } from "./page-state";

const pending = { data: undefined, errorUpdateCount: 0 };
const failed = { data: undefined, errorUpdateCount: 1 };
const loaded = { data: [], errorUpdateCount: 0 };
const stale = { data: [], errorUpdateCount: 1 };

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
