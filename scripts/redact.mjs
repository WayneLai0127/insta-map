import { homedir, userInfo } from "node:os";

const MIN_LENGTH = 4;

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

/**
 * Collects every value in the text of a .env file, plus the parts of any URL
 * among them that tools print on their own.
 * @param {string} text
 */
export const envFileValues = (text) => {
  /** @type {string[]} */
  const values = [];
  const pattern =
    /^\s*(?:export\s+)?[\w.-]+(?:\s*=[ \t]*|:[ \t]+)("(?:\\.|[^"])*"|'[^']*'|`[^`]*`|[^\r\n]*)/gm;
  for (const [, raw = ""] of text.matchAll(pattern)) {
    const quoted = /^(["'`])([\s\S]*)\1$/.exec(raw)?.[2];
    // Parsers disagree on whether an unquoted "#" starts a comment, so hide both.
    const candidates =
      quoted === undefined
        ? [raw.split("#")[0] ?? "", raw.split(/\s#/)[0] ?? ""]
        : [quoted];
    for (const value of candidates.map((candidate) => candidate.trim())) {
      // A multi-line value is printed a line at a time; \n may also be escaped.
      values.push(value, ...value.split(/\r?\n|\\n/));
      if (!URL.canParse(value)) continue;
      const { username, password, hostname, pathname } = new URL(value);
      const parts = LOCAL_HOSTS.includes(hostname)
        ? [password]
        : [username, password, hostname, pathname.replace(/^\//, "")];
      values.push(...parts, ...parts.map(safeDecode));
    }
  }
  return values;
};

/** @param {string} text */
const safeDecode = (text) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

/**
 * Builds a function that hides env values, inline `NAME=value` assignments and
 * personal paths in one line of text.
 * @param {string[]} secrets
 * @param {{ cwd?: string, home?: string, user?: string }} [places]
 * @returns {(line: string) => string}
 */
export const createRedactor = (
  secrets,
  { cwd = process.cwd(), home = homedir(), user = userInfo().username } = {},
) => {
  const hidden = [...new Set(secrets)]
    .filter((secret) => secret.trim().length >= MIN_LENGTH)
    .sort((a, b) => b.length - a.length);
  return (line) => {
    let out = line;
    for (const secret of hidden) out = out.replaceAll(secret, "***");
    return out
      .replace(/\b([A-Z][A-Z0-9_]{2,})=("[^"]*"|'[^']*'|\S+)/g, "$1=***")
      .replaceAll(cwd, ".")
      .replaceAll(home, "~")
      .replaceAll(user, "user");
  };
};
