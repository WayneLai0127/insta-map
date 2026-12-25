// Records headless Chrome to <out>.mp4 and <out>.gif. See "Recording evidence" in README.md.

// DevTools protocol messages are untyped.
/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import { execFileSync, spawn } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs, stripVTControlCharacters } from "node:util";

import { createRedactor, envFileValues } from "./redact.mjs";

const USAGE = `Usage:
  npm run record -- page <url> <steps.mjs> <out> [--width 1200] [--height 750]
  npm run record -- terminal <out> --run "<command>" [--run "<command>"...]`;

const CHROME =
  process.env.CHROME_PATH ??
  (process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "google-chrome");

/** The only variables a recorded command inherits, so shell secrets never reach it. */
const PASSED_ENV = [
  "PATH",
  "HOME",
  "USER",
  "LOGNAME",
  "SHELL",
  "LANG",
  "TMPDIR",
  "DOCKER_HOST",
  "DOCKER_CONTEXT",
];

/** @param {number} ms */
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** @typedef {Awaited<ReturnType<typeof openChrome>>} Recorder */

/**
 * Starts Chrome and returns the helpers that a steps file receives.
 * @param {string} dir
 * @param {{ width: number, height: number }} size
 */
const openChrome = async (dir, { width, height }) => {
  const profile = join(dir, "profile");
  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      "--hide-scrollbars",
      "--mute-audio",
      "--no-first-run",
      "--enable-unsafe-swiftshader",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      `--window-size=${width},${height}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  /** @type {Error | undefined} */
  let chromeError;
  chrome.on("error", (error) => (chromeError = error));

  const findPage = async () => {
    for (let i = 0; i < 100; i++) {
      if (chromeError) throw chromeError;
      try {
        const [port] = readFileSync(
          join(profile, "DevToolsActivePort"),
          "utf8",
        ).split("\n");
        const response = await fetch(`http://127.0.0.1:${port}/json/list`);
        const targets =
          /** @type {{ type: string, webSocketDebuggerUrl: string }[]} */ (
            await response.json()
          );
        const page = targets.find((target) => target.type === "page");
        if (page) return page.webSocketDebuggerUrl;
      } catch {
        // Chrome is still starting.
      }
      await sleep(150);
    }
    throw new Error("Chrome did not start");
  };

  /** @type {{ file: string, time: number }[]} */
  const frames = [];
  /** @type {string[]} */
  const logs = [];
  /** @type {Map<number, { done: (result: any) => void, fail: (error: Error) => void }>} */
  const pending = new Map();
  let nextId = 0;

  /** @type {WebSocket} */
  let socket;
  try {
    socket = new WebSocket(await findPage());
    await new Promise((done, fail) => {
      socket.addEventListener("open", done);
      socket.addEventListener("error", () =>
        fail(new Error("Could not connect to Chrome")),
      );
    });
  } catch (error) {
    chrome.kill();
    throw error;
  }

  /**
   * @param {string} method
   * @param {object} [params]
   * @returns {Promise<any>}
   */
  const send = (method, params = {}) =>
    new Promise((done, fail) => {
      if (socket.readyState !== WebSocket.OPEN)
        return fail(new Error("Chrome closed"));
      const id = ++nextId;
      pending.set(id, { done, fail });
      socket.send(JSON.stringify({ id, method, params }));
    });

  socket.addEventListener("close", () => {
    for (const { fail } of pending.values()) fail(new Error("Chrome closed"));
    pending.clear();
  });
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(String(event.data));
    if (message.id) {
      const call = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) call?.fail(new Error(message.error.message));
      else call?.done(message.result);
      return;
    }
    const { method, params } = message;
    if (method === "Page.screencastFrame") {
      const file = join(dir, `${String(frames.length).padStart(6, "0")}.jpg`);
      writeFileSync(file, Buffer.from(params.data, "base64"));
      frames.push({ file, time: params.metadata.timestamp });
      send("Page.screencastFrameAck", { sessionId: params.sessionId }).catch(
        () => undefined,
      );
    } else if (method === "Runtime.exceptionThrown") {
      const { exception, text } = params.exceptionDetails;
      logs.push(`exception: ${exception?.description ?? text}`);
    } else if (
      method === "Runtime.consoleAPICalled" &&
      params.type === "error"
    ) {
      const values = params.args.map(
        (/** @type {any} */ arg) => arg.value ?? arg.description,
      );
      // Drop the CSS arguments that belong to %c.
      const specifiers = String(values[0]).match(/%[csdifoO]/g) ?? [];
      const text = values
        .filter(
          (/** @type {any} */ _, /** @type {number} */ i) =>
            specifiers[i - 1] !== "%c",
        )
        .join(" ")
        .replaceAll("%c", "");
      logs.push(`console.error: ${text.slice(0, 300)}`);
    }
  });

  /**
   * Evaluates an expression in the page and returns its value.
   * @param {string} expression
   * @returns {Promise<any>}
   */
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails)
      throw new Error(
        exceptionDetails.exception?.description ?? exceptionDetails.text,
      );
    return result.value;
  };

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 700,
  });
  // A visible cursor and caption, so a viewer can follow along.
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `addEventListener("DOMContentLoaded", () => {
      const add = (id, css) => {
        const element = document.createElement("div");
        element.id = id;
        element.style.cssText = "position:fixed;z-index:2147483647;pointer-events:none;" + css;
        document.documentElement.append(element);
      };
      add("__cursor", "left:-50px;top:-50px;width:18px;height:18px;border-radius:50%;background:rgba(225,29,72,.55);border:2px solid #fff;box-shadow:0 0 4px #0008;transform:translate(-50%,-50%);transition:left .35s,top .35s");
      add("__caption", "display:none;bottom:14px;left:50%;transform:translateX(-50%);max-width:92vw;background:#111d;color:#fff;font:600 15px system-ui;padding:8px 14px;border-radius:8px");
    })`,
  });

  /** @param {string} url */
  const goto = async (url) => {
    const { errorText } = await send("Page.navigate", { url });
    if (errorText) throw new Error(`Could not open ${url}: ${errorText}`);
    await waitFor(
      `document.readyState !== "loading" && document.getElementById("__caption")`,
    );
  };

  /**
   * Waits until a page expression is truthy.
   * @param {string} expression
   * @param {number} [timeout]
   */
  const waitFor = async (expression, timeout = 15000) => {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      if (await evaluate(`!!(${expression})`).catch(() => false)) return;
      await sleep(100);
    }
    throw new Error(`Timed out waiting for ${expression}`);
  };

  /** Shows a caption, or hides it when empty. @param {string} text */
  const caption = (text) =>
    evaluate(`{
      const element = document.getElementById("__caption");
      element.textContent = ${JSON.stringify(text)};
      element.style.display = element.textContent ? "block" : "none";
    }`);

  /** Moves the cursor to a point and clicks. @param {number} x @param {number} y */
  const clickAt = async (x, y) => {
    await evaluate(
      `Object.assign(document.getElementById("__cursor").style, { left: "${x}px", top: "${y}px" })`,
    );
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    await sleep(400);
    for (const type of ["mousePressed", "mouseReleased"])
      await send("Input.dispatchMouseEvent", {
        type,
        x,
        y,
        button: "left",
        clickCount: 1,
      });
    await sleep(300);
  };

  /** Clicks the centre of the first match. @param {string} selector */
  const click = async (selector) => {
    const point = await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) return null;
      element.scrollIntoView({ block: "nearest" });
      const box = element.getBoundingClientRect();
      return [box.x + box.width / 2, box.y + box.height / 2];
    })()`);
    if (!point) throw new Error(`No element matches ${selector}`);
    await clickAt(point[0], point[1]);
  };

  /** Types into the focused element. @param {string} text */
  const type = async (text) => {
    for (const character of text) {
      await send("Input.insertText", { text: character });
      await sleep(70);
    }
  };

  /** @param {string} key @param {string} [code] @param {number} [keyCode] */
  const press = async (key, code = key, keyCode = 0) => {
    for (const eventType of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", {
        type: eventType,
        key,
        code,
        windowsVirtualKeyCode: keyCode,
      });
    await sleep(250);
  };

  /** Saves a PNG screenshot. @param {string} file */
  const screenshot = async (file) => {
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(file, Buffer.from(data, "base64"));
  };

  /** @param {unknown} condition @param {string} message */
  const assert = (condition, message) => {
    if (!condition) throw new Error(`Assertion failed: ${message}`);
    console.log(`ok  ${message}`);
  };

  const start = () =>
    send("Page.startScreencast", { format: "jpeg", quality: 85 });

  const close = () => {
    socket.close();
    chrome.kill();
  };

  return {
    evaluate,
    send,
    sleep,
    logs,
    frames,
    goto,
    waitFor,
    caption,
    click,
    clickAt,
    type,
    press,
    screenshot,
    assert,
    start,
    close,
  };
};

/**
 * Streams commands into the terminal page, stopping at the first failure.
 * @param {Recorder} page
 * @param {string[]} commands
 */
const recordCommands = async (page, commands) => {
  const secrets = readdirSync(".")
    .filter((file) => /^\.env(\.|$)/.test(file) && file !== ".env.example")
    .flatMap((file) => envFileValues(readFileSync(file, "utf8")));
  const redact = createRedactor(secrets);

  /** @param {string} name @param {unknown[]} args */
  const call = (name, ...args) =>
    page.evaluate(`${name}(${args.map((arg) => JSON.stringify(arg)).join()})`);
  /** @param {string[]} args */
  const git = (...args) =>
    execFileSync("git", args, { encoding: "utf8" }).trim();

  const dirty = git("status", "--porcelain") ? " + uncommitted changes" : "";
  await call("setHeader", `commit ${git("rev-parse", "HEAD")}${dirty}`);

  /** @type {Record<string, string | undefined>} */
  const commandEnv = { NO_COLOR: "1" };
  for (const name of PASSED_ENV)
    if (process.env[name]) commandEnv[name] = process.env[name];

  for (const command of commands) {
    const shown = `$ ${redact(command)}`;
    console.log(shown);
    await call("addLines", [shown], "command");

    /** @type {string[]} */
    let queue = [];
    const flush = async () => {
      const lines = queue;
      queue = [];
      if (lines.length) await call("addLines", lines);
    };

    const start = Date.now();
    const child = spawn(command, {
      shell: true,
      stdio: ["ignore", "pipe", "pipe"],
      env: /** @type {NodeJS.ProcessEnv} */ (commandEnv),
    });
    /** @type {string | null} */
    let exit = null;
    child.on("error", (error) => (exit = error.message));
    child.on("close", (code, signal) => (exit ??= String(code ?? signal)));

    for (const stream of [child.stdout, child.stderr]) {
      let rest = "";
      /** @param {string} line */
      const push = (line) => {
        const text = redact(
          stripVTControlCharacters(line)
            .replace(/\r$/, "")
            .replace(/^.*\r/, ""),
        );
        console.log(text);
        queue.push(text);
      };
      // Whole lines only, so a value split across chunks is still redacted.
      stream.setEncoding("utf8").on("data", (/** @type {string} */ chunk) => {
        const lines = (rest + chunk).split("\n");
        rest = lines.pop() ?? "";
        lines.forEach(push);
      });
      stream.on("end", () => {
        if (rest) push(rest);
      });
    }

    while (exit === null) {
      await flush();
      await sleep(50);
    }
    await flush();
    const seconds = ((Date.now() - start) / 1000).toFixed(1);
    const result = `exit code ${String(exit)} (${seconds}s)`;
    console.log(result);
    await call("addLines", [result, ""], exit === "0" ? "pass" : "fail");
    await sleep(1200);
    if (exit !== "0") throw new Error(`Command failed: ${redact(command)}`);
  }
};

/**
 * @param {Recorder["frames"]} frames
 * @param {string} dir
 * @param {string} out
 * @param {string} dither Text compresses far better without dithering.
 */
const encode = (frames, dir, out, dither) => {
  const last = frames.at(-1);
  if (!last) throw new Error("Chrome sent no frames");
  // Chrome only sends a frame when the page changes. Idle gaps are cut to 4s.
  const list = frames.map(({ file, time }, i) => {
    const gap = (frames[i + 1]?.time ?? time + 1) - time;
    const duration = Math.min(4, Math.max(0.02, gap));
    return `file '${file}'\nduration ${duration.toFixed(3)}\n`;
  });
  const listFile = join(dir, "frames.txt");
  writeFileSync(listFile, `${list.join("")}file '${last.file}'\n`);

  /** @param {string[]} args */
  const ffmpeg = (...args) =>
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
  mkdirSync(dirname(out), { recursive: true });
  ffmpeg(
    ...["-f", "concat", "-safe", "0", "-i", listFile],
    ...["-vf", "fps=20,pad=ceil(iw/2)*2:ceil(ih/2)*2"],
    ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24"],
    ...["-movflags", "+faststart", `${out}.mp4`],
  );
  ffmpeg(
    ...["-i", `${out}.mp4`, "-vf"],
    `fps=8,scale='min(900,iw)':-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=${dither}`,
    `${out}.gif`,
  );
};

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    width: { type: "string" },
    height: { type: "string" },
    run: { type: "string", multiple: true, default: [] },
  },
});
const [mode, ...rest] = positionals;
const isTerminal = mode === "terminal";
const [url, stepsFile, out] = isTerminal
  ? [new URL("terminal.html", import.meta.url).href, undefined, rest[0]]
  : rest;
const size = {
  width: Number(values.width ?? (isTerminal ? 1000 : 1200)),
  height: Number(values.height ?? (isTerminal ? 620 : 750)),
};

if (
  !url ||
  !out ||
  !size.width ||
  !size.height ||
  (isTerminal ? !values.run.length : mode !== "page" || !stepsFile)
) {
  console.error(USAGE);
  process.exit(2);
}

const dir = mkdtempSync(join(tmpdir(), "record-"));
try {
  execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
  const page = await openChrome(dir, size);
  try {
    await page.goto(url);
    await page.start();
    if (isTerminal) await recordCommands(page, values.run);
    else {
      const steps =
        /** @type {{ default: (page: Recorder) => Promise<void> }} */ (
          await import(pathToFileURL(resolve(stepsFile ?? "")).href)
        );
      await steps.default(page);
    }
  } catch (error) {
    process.exitCode = 1;
    console.error(error instanceof Error ? error.message : error);
  } finally {
    await sleep(600);
    page.close();
  }
  // A failed run is still written, so the failure can be watched.
  encode(page.frames, dir, out, isTerminal ? "none" : "bayer");
  console.log(`Wrote ${out}.mp4 and ${out}.gif`);
  if (page.logs.length) console.log(page.logs.join("\n"));
} catch (error) {
  process.exitCode = 1;
  console.error(error instanceof Error ? error.message : error);
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
