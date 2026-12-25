import { useEffect } from "react";

import Stars from "./Stars";
import { distanceKm, formatDistance, type Point } from "~/utils/geo";
import type { Place } from "~/utils/places";

const rowId = (id: number) => `place-${id}`;

const PlaceList = ({
  places,
  selectedId,
  location,
  onSelect,
}: {
  places: Place[];
  selectedId: number | null;
  location: Point | null;
  onSelect: (place: Place, from: HTMLElement) => void;
}) => {
  useEffect(() => {
    if (selectedId !== null)
      document
        .getElementById(rowId(selectedId))
        ?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <ul id="places" tabIndex={-1} aria-label="Places" className="divide-y">
      {places.map((place) => (
        <li key={place.id} id={rowId(place.id)}>
          <button
            type="button"
            aria-current={place.id === selectedId}
            onClick={(event) => onSelect(place, event.currentTarget)}
            className="w-full space-y-1 border-l-4 border-transparent px-3 py-3 text-left hover:bg-accent aria-[current=true]:border-blue-700 aria-[current=true]:bg-blue-50"
          >
            <span className="block font-medium">{place.name}</span>
            <span className="flex items-center justify-between gap-2 text-sm text-slate-600">
              <Stars value={place.stars} />
              {location && formatDistance(distanceKm(location, place))}
            </span>
            <span className="block text-sm text-slate-600">{place.author}</span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default PlaceList;
