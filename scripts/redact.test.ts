import { describe, expect, it } from "vitest";

import { createRedactor, envFileValues } from "./redact.mjs";

const places = { cwd: "/home/sam/app", home: "/home/sam", user: "sam" };
const redactWith = (env: string) => createRedactor(envFileValues(env), places);

describe("createRedactor", () => {
  it.each([
    ['A="s3cr3t value"', "got s3cr3t value here"],
    ["A='s3cr3t value'", "got s3cr3t value here"],
    ["A=s3cr3t # comment", "got s3cr3t here"],
    ["A=s3cr3t#comment", "got s3cr3t here"],
    ["A=abcd#s3cr3t", "got abcd#s3cr3t here"],
    ["A: s3cr3t", "got s3cr3t here"],
    ["export A=s3cr3t", "got s3cr3t here"],
    ["  A = s3cr3t", "got s3cr3t here"],
    ['A="-----BEGIN\ns3cr3t\nEND-----"', "s3cr3t"],
    ['A="-----BEGIN\\ns3cr3t\\nEND-----"', "s3cr3t"],
    ['A="mysql://root:s3cr3t@localhost/db"', "password is s3cr3t"],
    ['A="mysql://root:s3cr3t%21@localhost/db"', "password is s3cr3t!"],
  ])("hides the value of %j", (env, line) => {
    expect(redactWith(env)(line)).not.toContain("s3cr3t");
  });

  it("hides every part of a remote URL", () => {
    const redact = redactWith(
      'A="mysql://admin:s3cr3t@db.example.com:3306/live"',
    );
    expect(redact('database "live" at "db.example.com:3306" for admin')).toBe(
      'database "***" at "***:3306" for ***',
    );
  });

  it("hides a remote host whatever its case", () => {
    const redact = redactWith("A=mysql://DB.Example.com/live");
    expect(redact("DB.Example.com db.example.com")).toBe("*** ***");
  });

  it("keeps the path of a web URL", () => {
    const redact = redactWith("A=https://example.com/docs");
    expect(redact("docs at example.com")).toBe("docs at ***");
  });

  it("keeps the host, user and name of a local URL", () => {
    const line = 'database "app_db" at "127.0.0.1:3307" for root';
    const env = 'A="mysql://root:s3cr3t@127.0.0.1:3307/app_db"';
    expect(redactWith(env)(line)).toBe(line);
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

  it("hides personal paths that contain a secret", () => {
    const redact = redactWith("A=home");
    expect(redact("/home/sam/app/src")).toBe("./src");
  });

  it("hides a secret that is itself a personal path", () => {
    const redact = redactWith("A=/home/sam/app/private.pem");
    expect(redact("reading /home/sam/app/private.pem")).toBe("reading ***");
  });

  it("leaves ordinary output alone", () => {
    expect(redactWith("A=\nB=1")("Tests 27 passed (27)")).toBe(
      "Tests 27 passed (27)",
    );
  });
});
