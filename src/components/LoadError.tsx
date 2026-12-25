import Link from "next/link";

const LoadError = ({
  retrying,
  onRetry,
}: {
  retrying: boolean;
  onRetry: () => void;
}) => (
  <main className="flex h-[100dvh] items-center justify-center bg-muted p-4">
    <div className="w-full max-w-sm rounded-lg bg-card p-6 text-center shadow-md">
      <div role="alert">
        <h1 className="text-xl font-semibold">
          We couldn&apos;t load the places
        </h1>
        <p className="mt-2 text-muted-foreground">
          The server did not answer as expected. You can try again, or look
          around with invented places.
        </p>
      </div>
      <div className="mt-6 flex justify-center gap-3">
        <button
          type="button"
          // Not "disabled", which would drop the keyboard focus.
          aria-disabled={retrying}
          onClick={() => !retrying && onRetry()}
          className="min-w-28 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90 aria-disabled:opacity-60"
        >
          {retrying ? "Trying..." : "Try again"}
        </button>
        <Link
          href="/demo"
          className="rounded-md border px-4 py-2 font-medium hover:bg-accent"
        >
          View demo
        </Link>
      </div>
    </div>
  </main>
);

export default LoadError;
