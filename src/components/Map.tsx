import { useRef, useState } from "react";
import { MapPin } from "lucide-react";
import MapGL, { Marker, type MapRef } from "react-map-gl/maplibre";

import type { Place } from "~/utils/places";

const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

// MapLibre cannot find its own worker file once it is bundled.
const WORKER_URL = new URL(
  "maplibre-gl/dist/maplibre-gl-worker.mjs",
  import.meta.url,
).toString();

const DEFAULT_VIEW = { latitude: 24.1252222, longitude: 120.682733, zoom: 9 };

const Map = ({
  places,
  selectedId,
  onSelect,
}: {
  places: Place[];
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}) => {
  const mapRef = useRef<MapRef>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  const centerOn = (lat: number, lng: number) =>
    mapRef.current?.easeTo({ center: [lng, lat] });

  const handleLoad = () => {
    setStatus("ready");
    const map = mapRef.current?.getMap();
    map?.touchZoomRotate.disableRotation();
    map?.keyboard.disableRotation();
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => centerOn(coords.latitude, coords.longitude),
      (error) =>
        console.warn("Could not get the current location:", error.message),
    );
  };

  const handleMarkerClick = (place: Place) => {
    onSelect(place.id);
    centerOn(place.lat, place.lng);
  };

  return (
    <div className="relative h-full w-full">
      <MapGL
        ref={mapRef}
        initialViewState={DEFAULT_VIEW}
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
        onClick={() => onSelect(null)}
      >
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
              handleMarkerClick(place);
            }}
          >
            <button
              type="button"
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
          className="absolute left-1/2 top-4 -translate-x-1/2 rounded bg-white px-3 py-2 text-sm shadow-md"
        >
          {status === "loading"
            ? "Loading map..."
            : "The map could not be loaded. Check your connection and reload the page."}
        </p>
      )}
    </div>
  );
};

export default Map;
