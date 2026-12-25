import type { InstagramAccount } from "@prisma/client";
import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { generatePresignedURL, listKeys } from "~/utils/s3";

const AVATAR_FOLDER = "image/instagram-user/sm/";
const DEFAULT_AVATAR = "/favicon.ico";

const addAccountPhotoToInfo = async (accounts: InstagramAccount[]) => {
  try {
    const keys = new Set(await listKeys(AVATAR_FOLDER));
    return await Promise.all(
      accounts.map(async (account) => {
        const key = `${AVATAR_FOLDER}${account.id}.png` as const;
        return {
          ...account,
          profileImage: keys.has(key)
            ? await generatePresignedURL(key)
            : DEFAULT_AVATAR,
        };
      }),
    );
  } catch (error) {
    console.error("Could not load account images from S3:", error);
    return accounts.map((account) => ({
      ...account,
      profileImage: DEFAULT_AVATAR,
    }));
  }
};

export const instagramAccountRouter = createTRPCRouter({
  getAll: publicProcedure.query(async ({ ctx }) => {
    const accounts = await ctx.db.instagramAccount.findMany({
      take: 1000,
      orderBy: [{ id: "asc" }],
    });
    return addAccountPhotoToInfo(accounts);
  }),
  getById: publicProcedure
    .input(
      z.object({
        id: z.number(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const accounts = await ctx.db.instagramAccount.findMany({
        orderBy: [{ id: "asc" }],
        where: {
          id: input.id,
        },
      });
      return addAccountPhotoToInfo(accounts);
    }),
});
