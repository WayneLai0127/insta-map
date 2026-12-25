import { describe, expect, it } from "vitest";

import { groupKeysByPostId } from "./s3-keys";

const folder = "image/post/lg/";

describe("groupKeysByPostId", () => {
  it("does not mix ids that start with the same digits", () => {
    const keys = ["1/1.png", "10/10.png", "10/b.png", "100/100.png"].map(
      (name) => folder + name,
    );

    expect([...groupKeysByPostId(keys, folder)]).toEqual([
      [1, [`${folder}1/1.png`]],
      [10, [`${folder}10/10.png`, `${folder}10/b.png`]],
      [100, [`${folder}100/100.png`]],
    ]);
  });

  it.each([
    folder,
    `${folder}1/`,
    `${folder}1/old/1.png`,
    `${folder}1.png`,
    `${folder}01/1.png`,
    `${folder}draft/1.png`,
    "image/post/sm/1/1.png",
  ])("leaves out %s", (key) => {
    expect(groupKeysByPostId([key], folder).size).toBe(0);
  });
});
