# Insta Map

Insta Map plots Instagrammers' place reviews on a map. Pick one or more accounts to see only their reviews, and click a marker to read one.

It is a Next.js app (Pages Router) with a tRPC API, Prisma on MySQL, images in S3 and Google Maps.

> [!NOTE]
> The production database is currently unavailable, so <https://insta-map.vercel.app> loads but shows "Something went wrong while fetching posts...". Local development uses its own database and is not affected.

## Setup

You need Node.js 22 or newer and Docker.

```bash
npm ci
cp .env.example .env
docker compose up -d --wait
npm run db:push
npm run db:seed
npm run dev
```

The app runs at <http://localhost:3000>. MySQL listens on `127.0.0.1:3307`, so it does not clash with one already on 3306. `docker compose down` stops it, and adding `-v` also deletes its data.

The dummy values in `.env.example` are enough to start the app and query the database:

```bash
curl 'http://localhost:3000/api/trpc/post.getByIgId?input=%7B%22json%22%3A%7B%22id%22%3A1%7D%7D'
```

The home page needs more than that. It looks up images in S3, so without real AWS values it shows "Something went wrong while fetching posts...", and the map needs a real Google Maps key.

## Commands

| Command           | What it does                                                         |
| ----------------- | -------------------------------------------------------------------- |
| `npm run dev`     | Start the development server                                         |
| `npm run build`   | Build for production                                                 |
| `npm run check`   | Run the typecheck, lint, format check and tests at the same time     |
| `npm test`        | Run the tests                                                        |
| `npm run db:push` | Apply `prisma/schema.prisma` to the database in `DATABASE_URL`       |
| `npm run db:seed` | Load the demo data. Safe to repeat, and refuses a non-local database |
| `npm run record`  | Record a page or a terminal command as MP4 and GIF                   |

The demo data in `src/fixtures/demo-data.ts` is invented. Seeding overwrites the accounts and posts that have the same ids.

## Environment variables

`src/env.mjs` validates these when the app starts or builds. Set `SKIP_ENV_VALIDATION=1` to skip that.

| Variable                            | Required | Purpose                                                     |
| ----------------------------------- | -------- | ----------------------------------------------------------- |
| `DATABASE_URL`                      | Yes      | MySQL connection string                                     |
| `AWS_S3_ACCESS_KEY_ID`              | Yes      | Reads images from S3                                        |
| `AWS_S3_SECRET_ACCESS_KEY`          | Yes      | Reads images from S3                                        |
| `AWS_S3_BUCKET_NAME`                | Yes      | Bucket that holds the images                                |
| `AWS_S3_REGION`                     | No       | Bucket region. Falls back to `AWS_REGION`, then `us-east-1` |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`   | Yes      | Google Maps JavaScript API key                              |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | No       | Loads Clerk when set. Nothing in the app needs sign-in yet  |

## Recording evidence

Each pull request includes a screen recording. `npm run record` drives headless Chrome and needs [ffmpeg](https://ffmpeg.org) and Google Chrome. Set `CHROME_PATH` if Chrome is not in the usual place.

To record commands and their live output:

```bash
npm run record -- terminal out/check --run "npm run check" --run "npm run build"
```

The recording shows the commit, each command and its exit code. It stops at the first command that fails, and then exits with an error itself. Commands do not inherit your shell's variables. Values from `.env` files (four characters or longer), the parts of a remote URL among them, `NAME=value` assignments and your home folder are hidden, but watch the result before you publish it.

To record a page, write the steps in a file:

```js
// out/steps.mjs
export default async (page) => {
  await page.waitFor(`document.querySelector("#instagramAccount")`);
  await page.caption("Filter by account");
  await page.click("#instagramAccount");
  page.assert(page.logs.length === 0, "no console errors");
};
```

```bash
npm run record -- page http://localhost:3000 out/steps.mjs out/filter
```

`scripts/record.mjs` has the full list of helpers. Add `--width 390 --height 844` for a phone-sized page. Idle stretches longer than four seconds are cut short.
