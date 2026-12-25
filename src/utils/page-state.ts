type Query = { data: unknown; errorUpdateCount: number };

/**
 * Data that has loaded stays on screen even if a later refetch fails, and so
 * does the error while a retry runs.
 */
export const pageState = (queries: Query[]) => {
  if (queries.every((query) => query.data !== undefined)) return "ready";
  return queries.some((query) => query.errorUpdateCount > 0)
    ? "error"
    : "loading";
};
