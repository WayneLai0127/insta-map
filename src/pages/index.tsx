import { useMemo } from "react";

import LoadError from "~/components/LoadError";
import LoadingScreen from "~/components/LoadingScreen";
import PlaceMap from "~/components/PlaceMap";
import { api } from "~/utils/api";
import { pageState } from "~/utils/page-state";
import { toPlace } from "~/utils/places";

// The default of three retries leaves people waiting about 7s for the error.
const RETRY = { retry: 1 };

const Home = () => {
  const posts = api.post.getAll.useQuery(undefined, RETRY);
  const accounts = api.instagramAccount.getAll.useQuery(undefined, RETRY);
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
    <main className="h-screen">
      <PlaceMap places={places} accounts={accounts.data ?? []} />
    </main>
  );
};

export default Home;
