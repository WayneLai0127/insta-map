import {
  GetObjectCommand,
  ListObjectsV2Command,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { IMAGE_URL_TTL_SECONDS } from "./image-url";
import type { PathType } from "./s3-types";

const accessKeyId = process.env.AWS_S3_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_S3_SECRET_ACCESS_KEY;

const s3 = new S3Client({
  // aws-sdk v2 resolved the region from AWS_REGION / AMAZON_REGION and fell
  // back to us-east-1. v3 has no fallback, so keep the v2 resolution order.
  // AWS_S3_REGION (optional) takes precedence because AWS_REGION is reserved
  // on some hosts (e.g. Vercel) and may not match the bucket's region.
  region:
    [
      process.env.AWS_S3_REGION,
      process.env.AWS_REGION,
      process.env.AMAZON_REGION,
    ].find(Boolean) ?? "us-east-1",
  // v2 retried S3 calls against the bucket's real region on a region
  // redirect; v3 only does this when explicitly enabled.
  followRegionRedirects: true,
  // v2 fell back to the default credential provider chain when the explicit
  // keys were not set; v3 does the same when `credentials` is omitted.
  ...(accessKeyId && secretAccessKey
    ? { credentials: { accessKeyId, secretAccessKey } }
    : {}),
});

// Define functions for interacting with S3
export const generatePresignedURL = async (
  objectKey: PathType,
  expiration = IMAGE_URL_TTL_SECONDS,
): Promise<string> => {
  const command = new GetObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME!,
    Key: objectKey,
  });
  return getSignedUrl(s3, command, { expiresIn: expiration });
};

/** A page holds up to 1000 keys. The cap stops a bad token from looping forever. */
const MAX_LIST_PAGES = 20;

/** Lists every key that starts with `prefix`. */
export const listKeys = async (prefix: string): Promise<string[]> => {
  const keys = new Set<string>();
  let token: string | undefined;

  for (let page = 0; page < MAX_LIST_PAGES; page++) {
    const data = await s3.send(
      new ListObjectsV2Command({
        Bucket: process.env.AWS_S3_BUCKET_NAME!,
        Prefix: prefix,
        ContinuationToken: token,
      }),
    );
    for (const { Key } of data.Contents ?? []) if (Key) keys.add(Key);
    token = data.NextContinuationToken;
    if (!data.IsTruncated || !token) return [...keys];
  }

  console.error(
    `S3 listing of ${prefix} stopped after ${MAX_LIST_PAGES} pages`,
  );
  return [...keys];
};
