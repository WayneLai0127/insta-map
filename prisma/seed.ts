import { PrismaClient } from "@prisma/client";

import { demoAccounts, demoPosts } from "../src/fixtures/demo-data";
import { assertLocalDatabaseUrl } from "./seed-guard";

const main = async () => {
  // Pass the checked URL on, so the client cannot resolve a different one.
  const db = new PrismaClient({
    datasourceUrl: assertLocalDatabaseUrl(process.env.DATABASE_URL),
  });
  try {
    for (const { id, ...data } of demoAccounts)
      await db.instagramAccount.upsert({
        where: { id },
        create: { id, ...data },
        update: data,
      });
    for (const { id, createdAt, ...rest } of demoPosts) {
      const data = { ...rest, createdAt: new Date(createdAt) };
      await db.post.upsert({
        where: { id },
        create: { id, ...data },
        update: data,
      });
    }
    console.log(
      `Seeded ${demoAccounts.length} accounts and ${demoPosts.length} posts`,
    );
  } finally {
    await db.$disconnect();
  }
};

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
