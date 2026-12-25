/** What the map shows. Built from the API or from the demo fixture. */
export type Place = {
  id: number;
  name: string;
  lat: number;
  lng: number;
  review: string;
  stars: number;
  contact: string;
  openingHours: string;
  imageUrls: string[];
  author: string;
};

export type Account = {
  name: string;
  profileImage: string;
};

type PostRow = {
  id: number;
  locationName: string;
  // Typed Decimal by Prisma, but a string once it has crossed the API.
  lat: unknown;
  lng: unknown;
  review: string;
  stars: number;
  contactInfo: string;
  openingHours: string;
  imageUrls: string[];
  author: { name: string };
};

export const toPlace = (post: PostRow): Place => ({
  id: post.id,
  name: post.locationName,
  lat: Number(post.lat),
  lng: Number(post.lng),
  review: post.review,
  // The database column accepts any integer.
  stars: Math.min(5, Math.max(0, post.stars)),
  contact: post.contactInfo.trim(),
  openingHours: post.openingHours,
  imageUrls: post.imageUrls,
  author: post.author.name,
});

/** No selected account means all of them. */
export const filterByAccount = (places: Place[], accounts: string[]) =>
  accounts.length === 0
    ? places
    : places.filter((place) => accounts.includes(place.author));
