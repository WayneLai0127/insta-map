import { createNextApiHandler } from "@trpc/server/adapters/next";

import { appRouter } from "~/server/api/root";
import { createTRPCContext } from "~/server/api/trpc";

// export API handler
export default createNextApiHandler({
  router: appRouter,
  createContext: createTRPCContext,
  onError: ({ path, error }) =>
    console.error(
      "❌ tRPC failed on %s:",
      path ?? "<no-path>",
      // Clients only get a generic message for these, so log all of it.
      error.code === "INTERNAL_SERVER_ERROR" ? error : error.message,
    ),
});
