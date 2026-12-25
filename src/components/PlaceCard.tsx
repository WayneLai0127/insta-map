import { useEffect, useRef } from "react";
import Image from "next/image";
import { Clock, Navigation, Phone, X } from "lucide-react";

import PhotoStrip from "./PhotoStrip";
import Stars from "./Stars";
import { directionsUrl, phoneUrl } from "~/utils/place-links";
import type { Place } from "~/utils/places";

const PlaceCard = ({
  place,
  avatar,
  onClose,
  onImageError,
}: {
  place: Place;
  avatar?: string;
  onClose: () => void;
  onImageError: () => void;
}) => {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // An open account menu closes first. Capture sees it before it has closed.
      const inOpenMenu =
        event.target instanceof Element &&
        event.target.getAttribute("aria-expanded") === "true";
      if (event.key === "Escape" && !inOpenMenu) onClose();
    };
    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [onClose]);

  const phone = phoneUrl(place.contact);

  return (
    <article
      aria-label={place.name}
      // The map centres the selected pin, so stay clear of the middle.
      className="absolute inset-x-3 bottom-12 max-h-[min(40%,calc(50%-3.5rem))] space-y-3 overflow-y-auto break-words rounded-lg bg-card p-4 shadow-lg lg:inset-x-auto lg:bottom-auto lg:left-5 lg:top-5 lg:max-h-[calc(100%-5rem)] lg:w-72 short:left-3 short:right-auto short:top-3 short:max-h-none short:w-56"
    >
      <div className="flex items-start justify-between gap-2">
        <h2
          ref={heading}
          tabIndex={-1}
          className="min-w-0 text-lg font-semibold leading-tight"
        >
          {place.name}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-mr-2 -mt-2 shrink-0 rounded p-2 hover:bg-accent"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <Stars value={place.stars} />
      {place.imageUrls.length > 0 && (
        <PhotoStrip
          key={place.id}
          placeName={place.name}
          urls={place.imageUrls}
          onError={onImageError}
        />
      )}
      <p>{place.review}</p>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        {avatar && (
          <Image
            key={avatar}
            src={avatar}
            alt=""
            width={24}
            height={24}
            unoptimized
            onError={onImageError}
            className="h-6 w-6 rounded-full object-cover"
          />
        )}
        <span className="min-w-0">{place.author}</span>
      </p>
      {place.openingHours && (
        <p className="flex items-center gap-2 text-sm">
          <Clock className="h-4 w-4 shrink-0" aria-label="Opening hours" />
          <span className="min-w-0">{place.openingHours}</span>
        </p>
      )}
      {place.contact && (
        <p className="flex items-center gap-2 text-sm">
          <Phone className="h-4 w-4 shrink-0" aria-label="Contact" />
          {phone ? (
            <a href={phone} className="underline">
              {place.contact}
            </a>
          ) : (
            place.contact
          )}
        </p>
      )}
      <a
        href={directionsUrl(place)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90"
      >
        <Navigation className="h-4 w-4" />
        Directions
      </a>
    </article>
  );
};

export default PlaceCard;
