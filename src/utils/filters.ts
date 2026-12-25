import type { ParsedUrlQuery } from "node:querystring";

import type { Place } from "./places";

export type Filters = {
  search: string;
  /** 0 means any rating. */
  minStars: number;
  /** Empty means every account. */
  accounts: string[];
};

export const STAR_CHOICES = [3, 4, 5];

const list = (value: string | string[] | undefined) =>
  value === undefined ? [] : [value].flat();

/** Reads the filters from the URL and ignores values that make no sense. */
export const parseFilters = (
  query: ParsedUrlQuery,
  knownAccounts: string[],
): Filters => {
  const stars = Number(list(query.stars)[0]);
  const accounts = list(query.account);
  return {
    search: (list(query.q)[0] ?? "").trim(),
    minStars: STAR_CHOICES.includes(stars) ? stars : 0,
    accounts: knownAccounts.filter((name) => accounts.includes(name)),
  };
};

/** Writes the filters into the URL query and keeps its other parameters. */
export const withFilters = (
  { q: _q, stars: _stars, account: _account, ...others }: ParsedUrlQuery,
  { search, minStars, accounts }: Filters,
): ParsedUrlQuery => ({
  ...others,
  ...(search && { q: search }),
  ...(minStars > 0 && { stars: String(minStars) }),
  ...(accounts.length > 0 && { account: accounts }),
});

// NFKC makes full-width letters match normal ones.
const normalize = (text: string) => text.normalize("NFKC").toLowerCase();

export const filterPlaces = (
  places: Place[],
  { search, minStars, accounts }: Filters,
) => {
  const wanted = normalize(search);
  return places.filter(
    (place) =>
      place.stars >= minStars &&
      (accounts.length === 0 || accounts.includes(place.author)) &&
      [place.name, place.review, place.author].some((text) =>
        normalize(text).includes(wanted),
      ),
  );
};
