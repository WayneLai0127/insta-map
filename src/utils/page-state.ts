type Query = { data: unknown; isError: boolean };

/** Data that has loaded stays on screen even if a later refetch fails. */
export const pageState = (queries: Query[]) => {
  if (queries.every((query) => query.data !== undefined)) return "ready";
  return queries.some((query) => query.isError) ? "error" : "loading";
};
