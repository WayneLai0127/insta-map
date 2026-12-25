const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

/** Returns the URL if it points at this machine, otherwise throws. */
export const assertLocalDatabaseUrl = (databaseUrl: string | undefined) => {
  if (!databaseUrl) throw new Error("DATABASE_URL is not set");

  let host: string;
  try {
    host = new URL(databaseUrl).hostname.toLowerCase();
  } catch {
    // The URL holds a password, so keep it out of the message.
    throw new Error("DATABASE_URL is not a valid URL");
  }
  if (!LOCAL_HOSTS.includes(host))
    throw new Error(
      `Refusing to seed "${host}": only a local database is allowed`,
    );
  return databaseUrl;
};
