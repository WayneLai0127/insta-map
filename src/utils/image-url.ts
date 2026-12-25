/** How long a signed S3 image URL stays valid. */
export const IMAGE_URL_TTL_SECONDS = 3600;

/** A photo that fails before its URL expires is missing, so asking again will not help. */
export const haveImageUrlsExpired = (loadedAt: number, now: number) =>
  now - loadedAt >= IMAGE_URL_TTL_SECONDS * 1000;
