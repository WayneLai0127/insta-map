import { toPlace, type Account, type Place } from "~/utils/places";
import { demoAccounts, demoPosts } from "./demo-data";

const names = new Map(demoAccounts.map(({ id, name }) => [id, name]));

const photos: Record<number, string> = {
  1: "/demo/noodles.svg",
  2: "/demo/coffee.svg",
  3: "/demo/skewers.svg",
  4: "/demo/cake.svg",
};

export const demoPlaces: Place[] = demoPosts.map((post) =>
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
