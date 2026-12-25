import { useMemo } from "react";

import LoadError from "~/components/LoadError";
import LoadingScreen from "~/components/LoadingScreen";
import PlaceMap from "~/components/PlaceMap";
import { api } from "~/utils/api";
import { haveImageUrlsExpired, IMAGE_URL_TTL_SECONDS } from "~/utils/image-url";
import { pageState } from "~/utils/page-state";
import { toPlace } from "~/utils/places";

const OPTIONS = {
  // The default of three retries leaves people waiting about 7s for the error.
  retry: 1,
  // Every load signs new image URLs, so refetching on each focus would reload every photo.
  staleTime: (IMAGE_URL_TTL_SECONDS * 1000) / 2,
};

const Home = () => {
  const posts = api.post.getAll.useQuery(undefined, OPTIONS);
  const accounts = api.instagramAccount.getAll.useQuery(undefined, OPTIONS);
  const places = useMemo(() => (posts.data ?? []).map(toPlace), [posts.data]);

  const state = pageState([posts, accounts]);
  if (state === "loading") return <LoadingScreen />;
  if (state === "error")
    return (
      <LoadError
        retrying={posts.isFetching || accounts.isFetching}
        onRetry={() => {
          for (const query of [posts, accounts])
            if (query.data === undefined) void query.refetch();
        }}
      />
    );

  return (
    <main className="h-[100dvh]">
      <PlaceMap
        places={places}
        accounts={accounts.data ?? []}
        onImageError={() => {
          for (const query of [posts, accounts])
            if (haveImageUrlsExpired(query.dataUpdatedAt, Date.now()))
              void query.refetch();
        }}
      />
    </main>
  );
};

export default Home;
