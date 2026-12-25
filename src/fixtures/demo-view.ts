import { toPlace, type Account, type Place } from "~/utils/places";
import { demoAccounts, demoPosts } from "./demo-data";

const names = new Map(demoAccounts.map(({ id, name }) => [id, name]));

const photos: Record<number, string> = {
  1: "/demo/noodles.svg",
  2: "/demo/coffee.svg",
  3: "/demo/skewers.svg",
  4: "/demo/cake.svg",
};

// Newest first, like the API.
const newestFirst = [...demoPosts].sort((a, b) =>
  b.createdAt.localeCompare(a.createdAt),
);

export const demoPlaces: Place[] = newestFirst.map((post) =>
  toPlace({
    ...post,
    author: { name: names.get(post.instagramId)! },
    imageUrls: [photos[post.instagramId]!, "/demo/shop.svg"],
  }),
);

export const demoAccountViews: Account[] = demoAccounts.map(({ name }) => ({
  name,
  profileImage: "/favicon.ico",
}));
