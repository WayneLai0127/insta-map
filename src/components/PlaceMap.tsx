import { useCallback, useMemo, useRef, useState, type RefObject } from "react";
import { useRouter } from "next/router";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { MapRef } from "react-map-gl/maplibre";

import FilterPanel from "./FilterPanel";
import ListControls, { type Sort } from "./ListControls";
import Map from "./Map";
import PlaceCard from "./PlaceCard";
import PlaceList from "./PlaceList";
import {
  filterPlaces,
  parseFilters,
  withFilters,
  type Filters,
} from "~/utils/filters";
import { sortByDistance, type Point } from "~/utils/geo";
import type { Account, Place } from "~/utils/places";
import { useLocation } from "~/utils/use-location";

const NO_FILTERS: Filters = { search: "", minStars: 0, accounts: [] };

const centerOn = (map: RefObject<MapRef | null>, { lat, lng }: Point) =>
  map.current?.easeTo({ center: [lng, lat] });

const PlaceMap = ({
  places,
  accounts,
  onImageError,
}: {
  places: Place[];
  accounts: Account[];
  onImageError: () => void;
}) => {
  const router = useRouter();
  // The URL holds the filters, so a reload or a shared link keeps them.
  const filters = useMemo(
    () =>
      parseFilters(
        router.query,
        accounts.map((account) => account.name),
      ),
    [router.query, accounts],
  );
  const changeFilters = (changes: Partial<Filters>) =>
    void router.replace(
      { query: withFilters(router.query, { ...filters, ...changes }) },
      undefined,
      { shallow: true, scroll: false },
    );
  const clearFilters = () => changeFilters(NO_FILTERS);

  const visiblePlaces = useMemo(
    () => filterPlaces(places, filters),
    [places, filters],
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selectedPlace = visiblePlaces.find((place) => place.id === selectedId);
  // Forget a place that was filtered out, or its card would reopen with the filter off.
  if (selectedId !== null && !selectedPlace) setSelectedId(null);

  // Only matters below md, where the results are a sheet over the map.
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetToggle = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement>(null);
  const closeCard = useCallback(() => {
    const focused = document.activeElement;
    const focusIsInCard =
      focused === document.body || focused?.closest("article");
    setSelectedId(null);
    if (!focusIsInCard) return;
    // A row inside the closed sheet cannot take the focus, but the toggle can.
    if (opener.current?.getClientRects().length) opener.current.focus();
    else sheetToggle.current?.focus();
  }, []);

  const mapRef = useRef<MapRef>(null);
  const { location, status: locationStatus, locate } = useLocation();
  const [sort, setSort] = useState<Sort>("newest");
  const listedPlaces = useMemo(
    () =>
      sort === "nearest" && location
        ? sortByDistance(visiblePlaces, location)
        : visiblePlaces,
    [visiblePlaces, sort, location],
  );

  const selections = useRef(0);
  const selectPlace = useCallback((place: Place, from: HTMLElement) => {
    selections.current++;
    opener.current = from;
    setSheetOpen(false);
    setSelectedId(place.id);
    centerOn(mapRef, place);
  }, []);
  const showLocation = (button: HTMLElement) => {
    const before = selections.current;
    locate((found) => {
      // A place picked while waiting for the answer stays in view.
      if (selections.current !== before) return;
      centerOn(mapRef, found);
      // Show the map, unless the visitor has gone on to use the sheet.
      const focused = document.activeElement;
      if (focused !== button && focused !== document.body) return;
      sheetToggle.current?.focus();
      setSheetOpen(false);
    });
  };

  return (
    <div className="relative flex h-full flex-col-reverse md:flex-row">
      <a
        href="#places"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("places")?.focus();
        }}
        className="z-20 hidden rounded bg-card px-3 py-2 font-medium shadow-lg md:sr-only md:block md:focus:not-sr-only md:focus:absolute md:focus:left-3 md:focus:top-3 md:focus:px-3 md:focus:py-2"
      >
        Skip to the list of places
      </a>
      <button
        ref={sheetToggle}
        type="button"
        aria-expanded={sheetOpen}
        aria-controls="results"
        onClick={() => {
          setSheetOpen(!sheetOpen);
          // The sheet would cover an open card.
          setSelectedId(null);
        }}
        className="flex h-12 shrink-0 items-center justify-center gap-2 border-t bg-card font-medium md:hidden"
      >
        {sheetOpen ? (
          <>
            Show map <ChevronDown className="h-5 w-5" />
          </>
        ) : (
          <>
            Search and list ({visiblePlaces.length})
            <ChevronUp className="h-5 w-5" />
          </>
        )}
      </button>
      <aside
        id="results"
        className={`absolute inset-x-0 bottom-12 z-10 h-[75%] flex-col overflow-y-auto rounded-t-xl bg-card shadow-[0_-4px_16px_rgba(0,0,0,0.2)] md:static md:flex md:h-full md:w-80 md:shrink-0 md:overflow-visible md:rounded-none md:shadow-lg ${
          sheetOpen ? "flex" : "hidden"
        }`}
      >
        <FilterPanel
          accounts={accounts}
          filters={filters}
          shown={visiblePlaces.length}
          total={places.length}
          onChange={changeFilters}
          onClear={clearFilters}
        />
        <ListControls
          status={locationStatus}
          hasLocation={location !== null}
          sort={sort}
          onLocate={showLocation}
          onSort={setSort}
        />
        <div className="border-t md:min-h-0 md:flex-1 md:overflow-y-auto">
          <PlaceList
            places={listedPlaces}
            selectedId={selectedId}
            location={location}
            onSelect={selectPlace}
          />
        </div>
      </aside>
      <div className="relative min-h-0 min-w-0 flex-1">
        <h1 className="sr-only">Insta Map</h1>
        <Map
          mapRef={mapRef}
          places={visiblePlaces}
          selectedId={selectedId}
          location={location}
          onSelect={selectPlace}
          onDeselect={() => setSelectedId(null)}
        />
        {places.length > 0 && visiblePlaces.length === 0 && (
          <div className="absolute left-1/2 top-1/2 w-64 -translate-x-1/2 rounded-lg bg-card p-4 text-center shadow-lg">
            <p className="font-semibold">No places match</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Show all places
            </button>
          </div>
        )}
        {selectedPlace && (
          <PlaceCard
            key={selectedPlace.id}
            place={selectedPlace}
            avatar={
              accounts.find((account) => account.name === selectedPlace.author)
                ?.profileImage
            }
            onClose={closeCard}
            onImageError={onImageError}
          />
        )}
      </div>
    </div>
  );
};

export default PlaceMap;
