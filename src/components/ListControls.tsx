import { LocateFixed } from "lucide-react";

export type Sort = "newest" | "nearest";

const MESSAGES = {
  idle: "",
  locating: "",
  denied:
    "Your location is blocked. Allow it in the browser's settings for this site and try again.",
  unavailable: "Your location is not available right now.",
};

const ListControls = ({
  status,
  hasLocation,
  sort,
  onLocate,
  onSort,
}: {
  status: keyof typeof MESSAGES;
  hasLocation: boolean;
  sort: Sort;
  onLocate: () => void;
  onSort: (sort: Sort) => void;
}) => (
  <div className="px-3 pb-3">
    <div className="flex items-center justify-between gap-2 text-sm">
      <button
        type="button"
        aria-disabled={status === "locating"}
        onClick={() => status !== "locating" && onLocate()}
        className="flex h-9 shrink-0 items-center gap-2 rounded-md border px-3 font-medium hover:bg-accent"
      >
        <LocateFixed className="h-4 w-4" />
        {status === "locating" ? "Locating..." : "Near me"}
      </button>
      <select
        aria-label="Sort places"
        value={sort}
        onChange={(event) => onSort(event.target.value as Sort)}
        className="hidden h-9 min-w-0 rounded border border-[#ccc] bg-white px-2 md:block"
      >
        <option value="newest">Newest first</option>
        <option value="nearest" disabled={!hasLocation}>
          {hasLocation ? "Nearest first" : "Nearest first (use Near me)"}
        </option>
      </select>
    </div>
    <p role="status" className="text-sm text-destructive [&:not(:empty)]:mt-2">
      {MESSAGES[status]}
    </p>
  </div>
);

export default ListControls;
