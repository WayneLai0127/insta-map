import { toPlace, type Account, type Place } from "~/utils/places";
import { demoAccounts, demoPosts } from "./demo-data";

const names = new Map(demoAccounts.map(({ id, name }) => [id, name]));

export const demoPlaces: Place[] = demoPosts.map((post) =>
  toPlace({ ...post, author: { name: names.get(post.instagramId)! } }),
);

export const demoAccountViews: Account[] = demoAccounts.map(({ name }) => ({
  name,
  profileImage: "/favicon.ico",
}));
