import type { InstagramAccount, Post } from "@prisma/client";
import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { generatePresignedURL, listKeys } from "~/utils/s3";
import { groupKeysByPostId } from "~/utils/s3-keys";
import type { ImageSize, PathType } from "~/utils/s3-types";

async function addImageToPost<T extends Post>(
  posts: T[],
  imageSize: ImageSize = "lg",
) {
  const folder = `image/post/${imageSize}/`;
  try {
    const keysByPostId = groupKeysByPostId(await listKeys(folder), folder);
    return await Promise.all(
      posts.map(async (post) => ({
        ...post,
        imageUrls: await Promise.all(
          (keysByPostId.get(post.id) ?? []).map((key) =>
            generatePresignedURL(key as PathType),
          ),
        ),
      })),
    );
  } catch (error) {
    console.error("Could not load post images from S3:", error);
    return posts.map((post) => ({ ...post, imageUrls: [] as string[] }));
  }
}

function addInstagramAccountInfoToPost(
  posts: Post[],
  accounts: InstagramAccount[],
) {
  const accountsById = new Map(
    accounts.map((account) => [account.id, account]),
  );
  return posts.flatMap((post) => {
    const author = accountsById.get(post.instagramId);
    if (author) return [{ ...post, author }];
    console.error(
      `Skipped post ${post.id}: account ${post.instagramId} does not exist`,
    );
    return [];
  });
}

export const postRouter = createTRPCRouter({
  getAll: publicProcedure.query(async ({ ctx }) => {
    const posts = await ctx.db.post.findMany({
      take: 1000,
      orderBy: [{ createdAt: "desc" }],
    });

    const accounts = await ctx.db.instagramAccount.findMany();

    return addImageToPost(addInstagramAccountInfoToPost(posts, accounts));
  }),
  getByIgId: publicProcedure
    .input(
      z.object({
        id: z.number(),
      }),
    )
    .query(({ ctx, input }) => {
      return ctx.db.post.findMany({
        orderBy: [{ createdAt: "desc" }],
        where: {
          instagramId: input.id,
        },
      });
    }),
});
