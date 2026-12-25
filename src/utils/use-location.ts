import { useState } from "react";

import type { Point } from "./geo";

type Status = "idle" | "locating" | "denied" | "unavailable";

/** The visitor's position. Asked for only on request and kept only in memory. */
export const useLocation = () => {
  const [location, setLocation] = useState<Point | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  const locate = (onFound: (location: Point) => void) => {
    // Browsers leave this out on pages without HTTPS.
    if (!("geolocation" in navigator)) return setStatus("unavailable");
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const found = { lat: coords.latitude, lng: coords.longitude };
        setLocation(found);
        setStatus("idle");
        onFound(found);
      },
      (error) =>
        setStatus(
          error.code === error.PERMISSION_DENIED ? "denied" : "unavailable",
        ),
      { timeout: 10_000, maximumAge: 60_000 },
    );
  };

  return { location, status, locate };
};
