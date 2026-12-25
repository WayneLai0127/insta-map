import { type AppType } from "next/app";
import { ClerkProvider } from "@clerk/nextjs";
import Head from "next/head";

import { api } from "~/utils/api";

import "maplibre-gl/dist/maplibre-gl.css";
import "~/styles/globals.css";

// Nothing uses Clerk yet, so the app must run without a key.
const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

const MyApp: AppType = ({ Component, pageProps }) => {
  const page = (
    <>
      <Head>
        <title>Insta Map</title>
        <meta name="description" content="🗺️" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Component {...pageProps} />
    </>
  );
  return hasClerk ? <ClerkProvider {...pageProps}>{page}</ClerkProvider> : page;
};

export default api.withTRPC(MyApp);
