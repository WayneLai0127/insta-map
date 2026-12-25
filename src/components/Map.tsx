import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { MapPin } from "lucide-react";
import MapGL, { Marker, type MapRef } from "react-map-gl/maplibre";

import { boundsOf, type Point } from "~/utils/geo";
import type { Place } from "~/utils/places";

const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

// MapLibre cannot find its own worker file once it is bundled.
const WORKER_URL = new URL(
  "maplibre-gl/dist/maplibre-gl-worker.mjs",
  import.meta.url,
).toString();

const DEFAULT_VIEW = { latitude: 24.1252222, longitude: 120.682733, zoom: 9 };

// Pins stand on their point, so they need more room above it.
const FIT_OPTIONS = {
  padding: { top: 80, bottom: 50, left: 50, right: 50 },
  maxZoom: 14,
};

const idsOf = (places: Place[]) => places.map((place) => place.id).join();

const Map = ({
  mapRef,
  places,
  selectedId,
  location,
  onSelect,
  onDeselect,
}: {
  mapRef: RefObject<MapRef | null>;
  places: Place[];
  selectedId: number | null;
  location: Point | null;
  onSelect: (place: Place, from: HTMLElement) => void;
  onDeselect: () => void;
}) => {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [initialBounds] = useState(() => boundsOf(places));
  const fittedIds = useRef(idsOf(places));

  // Fit when the set of places changes, but not when the same ones are refetched.
  const fitPlaces = useCallback(
    (animate: boolean) => {
      const map = mapRef.current;
      const ids = idsOf(places);
      if (!map || ids === fittedIds.current) return;
      fittedIds.current = ids;
      const bounds = boundsOf(places);
      if (bounds) map.fitBounds(bounds, { ...FIT_OPTIONS, animate });
    },
    [mapRef, places],
  );
  useEffect(() => fitPlaces(status === "ready"), [fitPlaces, status]);

  const handleLoad = () => {
    // The filters in a link can arrive while the map loads. Do not animate those.
    fitPlaces(false);
    setStatus("ready");
    const map = mapRef.current?.getMap();
    map?.touchZoomRotate.disableRotation();
    map?.keyboard.disableRotation();
  };

  return (
    <div className="relative h-full w-full">
      <MapGL
        ref={mapRef}
        initialViewState={
          initialBounds
            ? { bounds: initialBounds, fitBoundsOptions: FIT_OPTIONS }
            : DEFAULT_VIEW
        }
        mapStyle={MAP_STYLE}
        workerUrl={WORKER_URL}
        dragRotate={false}
        touchPitch={false}
        onLoad={handleLoad}
        onError={({ error }) => {
          console.error("Map error:", error);
          // One missing tile after the map has loaded is not worth a message.
          setStatus((current) => (current === "ready" ? current : "failed"));
        }}
        onClick={onDeselect}
      >
        {location && (
          <Marker latitude={location.lat} longitude={location.lng}>
            <span
              role="img"
              aria-label="Your location"
              className="block h-4 w-4 rounded-full border-2 border-white bg-sky-500 shadow-[0_0_0_6px_rgba(14,165,233,0.3)]"
            />
          </Marker>
        )}
        {places.map((place) => (
          <Marker
            key={place.id}
            latitude={place.lat}
            longitude={place.lng}
            anchor="bottom"
            style={{ zIndex: place.id === selectedId ? 1 : 0 }}
            onClick={(event) => {
              // Otherwise the map's own click handler closes the card again.
              event.originalEvent.stopPropagation();
              const pin = event.target.getElement().querySelector("button");
              if (pin) onSelect(place, pin);
            }}
          >
            <button
              type="button"
              // The list is the keyboard path. Up to 1000 more tab stops would bury it.
              tabIndex={-1}
              title={place.name}
              aria-label={place.name}
              className="block"
            >
              <MapPin
                className={`h-9 w-9 text-white drop-shadow ${
                  place.id === selectedId ? "fill-blue-700" : "fill-red-600"
                }`}
                strokeWidth={1.5}
              />
            </button>
          </Marker>
        ))}
      </MapGL>
      {status !== "ready" && (
        <p
          role="status"
          className="absolute bottom-12 left-1/2 -translate-x-1/2 rounded bg-white px-3 py-2 text-sm shadow-md"
        >
          {status === "loading"
            ? "Loading map..."
            : "The map could not be loaded. Reload the page to try again."}
        </p>
      )}
    </div>
  );
};

export default Map;
