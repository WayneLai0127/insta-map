import Head from "next/head";
import Link from "next/link";

import PlaceMap from "~/components/PlaceMap";
import { demoAccountViews, demoPlaces } from "~/fixtures/demo-view";

const Demo = () => (
  <>
    <Head>
      <title>Demo | Insta Map</title>
      <meta name="robots" content="noindex" />
    </Head>
    <div className="flex h-[100dvh] flex-col">
      <header className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">
        <strong>Demo:</strong> these places and accounts are invented.{" "}
        <Link href="/" className="font-medium underline">
          Open the live map
        </Link>
      </header>
      <main className="min-h-0 flex-1">
        <PlaceMap
          places={demoPlaces}
          accounts={demoAccountViews}
          onImageError={() => undefined}
        />
      </main>
    </div>
  </>
);

export default Demo;
