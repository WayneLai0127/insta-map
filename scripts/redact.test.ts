import { describe, expect, it } from "vitest";

import { createRedactor, envFileValues } from "./redact.mjs";

const places = { cwd: "/home/sam/app", home: "/home/sam", user: "sam" };
const redactWith = (env: string) => createRedactor(envFileValues(env), places);

describe("createRedactor", () => {
  it.each([
    ['A="s3cr3t value"', "got s3cr3t value here"],
    ["A='s3cr3t value'", "got s3cr3t value here"],
    ["A=s3cr3t # comment", "got s3cr3t here"],
    ["export A=s3cr3t", "got s3cr3t here"],
    ["  A = s3cr3t", "got s3cr3t here"],
    ['A="-----BEGIN\ns3cr3t\nEND-----"', "s3cr3t"],
    ['A="-----BEGIN\\ns3cr3t\\nEND-----"', "s3cr3t"],
    ['A="mysql://root:s3cr3t@localhost/db"', "password is s3cr3t"],
    ['A="mysql://root:s3cr3t%21@localhost/db"', "password is s3cr3t!"],
  ])("hides the value of %j", (env, line) => {
    expect(redactWith(env)(line)).not.toContain("s3cr3t");
  });

  it("hides a longer value before a shorter one it contains", () => {
    expect(redactWith("A=abcd\nB=abcdefgh")("x abcdefgh y")).toBe("x *** y");
  });

  it("hides inline assignments but keeps the name", () => {
    expect(redactWith("")('API_KEY="a b" TOKEN=abc npm run x')).toBe(
      "API_KEY=*** TOKEN=*** npm run x",
    );
  });

  it("hides personal paths", () => {
    expect(redactWith("")("/home/sam/app/src /home/sam/.npmrc by sam")).toBe(
      "./src ~/.npmrc by user",
    );
  });

  it("leaves ordinary output alone", () => {
    expect(redactWith("A=\nB=1")("Tests 27 passed (27)")).toBe(
      "Tests 27 passed (27)",
    );
  });
});
