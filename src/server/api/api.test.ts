import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import type { NextApiRequest, NextApiResponse } from "next";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import handler from "~/pages/api/trpc/[trpc]";

const db = vi.hoisted(() => {
  process.env.SKIP_ENV_VALIDATION = "1";
  process.env.AWS_S3_ACCESS_KEY_ID = "test";
  process.env.AWS_S3_SECRET_ACCESS_KEY = "test";
  process.env.AWS_S3_BUCKET_NAME = "test-bucket";
  return {
    post: { findMany: vi.fn() },
    instagramAccount: { findMany: vi.fn() },
  };
});
vi.mock("~/server/db", () => ({ db }));

const send = vi.spyOn(S3Client.prototype, "send");
const log = vi.spyOn(console, "error");

/** Serves these keys by prefix, `pageSize` at a time. */
const serveKeys = (keys: string[], pageSize = 1000) =>
  send.mockImplementation((command) => {
    if (!(command instanceof ListObjectsV2Command))
      throw new Error(`Unexpected ${command.constructor.name}`);
    const { Prefix = "", ContinuationToken } = command.input;
    const matches = keys.filter((key) => key.startsWith(Prefix)).sort();
    const end = Number(ContinuationToken ?? 0) + pageSize;
    return {
      Contents: matches.slice(end - pageSize, end).map((Key) => ({ Key })),
      IsTruncated: end < matches.length,
      NextContinuationToken: end < matches.length ? String(end) : undefined,
    };
  });

const failS3 = () =>
  send.mockImplementation(() => {
    throw new Error("S3 is down");
  });

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  server = createServer((req, res) => {
    const { pathname, searchParams } = new URL(req.url ?? "", baseUrl);
    const query = {
      ...Object.fromEntries(searchParams),
      trpc: pathname.slice(1),
    };
    void handler(
      Object.assign(req, { query }) as unknown as NextApiRequest,
      res as NextApiResponse,
    );
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => server.close());

beforeEach(() => {
  log.mockImplementation(() => undefined);
  serveKeys([]);
  db.instagramAccount.findMany.mockResolvedValue([{ id: 1, name: "demo" }]);
  db.post.findMany.mockResolvedValue([{ id: 1, instagramId: 1 }]);
});
afterEach(() => vi.resetAllMocks());

type Body<T> = {
  result?: { data: { json: T } };
  error?: { json: { message: string; data: Record<string, unknown> } };
};

const call = async <T>(path: string, input?: unknown) => {
  const search =
    input === undefined
      ? ""
      : `?input=${encodeURIComponent(JSON.stringify({ json: input }))}`;
  const response = await fetch(`${baseUrl}/${path}${search}`);
  const text = await response.text();
  const { result, error } = JSON.parse(text) as Body<T>;
  return {
    status: response.status,
    text,
    data: result?.data.json,
    error: error?.json,
  };
};

const getPosts = async () => {
  const { data } =
    await call<{ id: number; imageUrls: string[] }[]>("post.getAll");
  return data?.map(({ id, imageUrls }) => ({
    id,
    images: imageUrls.map((url) => new URL(url).pathname),
  }));
};

const getAvatars = async () => {
  const { data } = await call<{ profileImage: string }[]>(
    "instagramAccount.getAll",
  );
  return data?.map(({ profileImage }) => profileImage.split("?")[0]);
};

describe("post.getAll", () => {
  it("gives posts 1, 10 and 100 only their own images", async () => {
    db.post.findMany.mockResolvedValue(
      [1, 10, 100].map((id) => ({ id, instagramId: 1 })),
    );
    serveKeys([1, 10, 100].map((id) => `image/post/lg/${id}/${id}.png`));

    expect(await getPosts()).toEqual([
      { id: 1, images: ["/image/post/lg/1/1.png"] },
      { id: 10, images: ["/image/post/lg/10/10.png"] },
      { id: 100, images: ["/image/post/lg/100/100.png"] },
    ]);
  });

  it("reads every page of the listing", async () => {
    const files = ["a", "b", "c", "d", "e"];
    serveKeys(
      files.map((name) => `image/post/lg/1/${name}.png`),
      2,
    );

    expect((await getPosts())?.[0]?.images).toHaveLength(5);
  });

  it("stops when the listing never ends", async () => {
    send.mockImplementation(() => ({
      Contents: [{ Key: "image/post/lg/1/1.png" }],
      IsTruncated: true,
      NextContinuationToken: "same-token",
    }));

    expect(await getPosts()).toEqual([
      { id: 1, images: ["/image/post/lg/1/1.png"] },
    ]);
    expect(send).toHaveBeenCalledTimes(20);
    expect(log).toHaveBeenCalledWith(
      expect.stringContaining("stopped after 20 pages"),
    );
  });

  it("returns posts without images when S3 fails, and logs why", async () => {
    failS3();

    expect(await getPosts()).toEqual([{ id: 1, images: [] }]);
    expect(log).toHaveBeenCalledWith(
      "Could not load post images from S3:",
      new Error("S3 is down"),
    );
  });

  it("skips and logs a post whose account is missing", async () => {
    db.post.findMany.mockResolvedValue([
      { id: 1, instagramId: 1 },
      { id: 2, instagramId: 99 },
    ]);

    expect(await getPosts()).toEqual([{ id: 1, images: [] }]);
    expect(log).toHaveBeenCalledWith(
      "Skipped post 2: account 99 does not exist",
    );
  });
});

describe("instagramAccount.getAll", () => {
  beforeEach(() => {
    db.instagramAccount.findMany.mockResolvedValue([{ id: 1 }, { id: 10 }]);
  });

  it("uses the default avatar only for accounts without one", async () => {
    serveKeys(["image/instagram-user/sm/10.png"]);

    expect(await getAvatars()).toEqual([
      "/favicon.ico",
      expect.stringMatching(/^https:.*\/image\/instagram-user\/sm\/10\.png$/),
    ]);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("uses the default avatar for everyone when S3 fails, and logs why", async () => {
    failS3();

    expect(await getAvatars()).toEqual(["/favicon.ico", "/favicon.ico"]);
    expect(log).toHaveBeenCalledWith(
      "Could not load account images from S3:",
      new Error("S3 is down"),
    );
  });
});

describe("errors", () => {
  it("hides the cause of an internal error from clients but logs it", async () => {
    const message =
      "Invalid `prisma.post.findMany()` invocation: Can't reach database server at `db.example.com`";
    db.post.findMany.mockRejectedValue(new Error(message));

    const { status, text, error } = await call("post.getAll");

    expect(status).toBe(500);
    expect(error).toEqual({
      message: "Something went wrong on the server.",
      code: -32603,
      data: {
        code: "INTERNAL_SERVER_ERROR",
        httpStatus: 500,
        path: "post.getAll",
        zodError: null,
      },
    });
    expect(text).not.toMatch(/prisma|database|db\.example\.com|stack/i);
    expect(log).toHaveBeenCalledWith(
      "❌ tRPC failed on %s:",
      "post.getAll",
      expect.objectContaining({ message }),
    );
  });

  it("keeps the details of a validation error", async () => {
    const { status, error } = await call("post.getByIgId", { id: "one" });

    expect(status).toBe(400);
    expect(error?.message).toContain("expected number, received string");
    expect(error?.data.zodError).toMatchObject({
      fieldErrors: { id: [expect.stringContaining("expected number")] },
    });
  });

  it("keeps the message of a BAD_REQUEST error", async () => {
    const response = await fetch(`${baseUrl}/post.getByIgId?input=nope`);

    expect(response.status).toBe(400);
    expect(await response.text()).toContain("is not valid JSON");
  });

  it("keeps the message of a NOT_FOUND error", async () => {
    const { status, error } = await call("post.hello", { text: "hi" });

    expect(status).toBe(404);
    expect(error?.message).toBe('No procedure found on path "post.hello"');
  });
});
