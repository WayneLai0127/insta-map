export type Point = { lat: number; lng: number };

const EARTH_RADIUS_KM = 6371;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Straight-line distance (haversine formula). */
export const distanceKm = (a: Point, b: Point) => {
  const h =
    Math.sin(radians(b.lat - a.lat) / 2) ** 2 +
    Math.cos(radians(a.lat)) *
      Math.cos(radians(b.lat)) *
      Math.sin(radians(b.lng - a.lng) / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
};

export const formatDistance = (km: number) => {
  const metres = Math.round(km * 100) * 10;
  if (metres < 1000) return `${metres} m`;
  return `${km < 9.95 ? km.toFixed(1) : Math.round(km)} km`;
};

export const sortByDistance = <T extends Point>(points: T[], from: Point) =>
  points
    .map((point) => ({ point, km: distanceKm(from, point) }))
    .sort((a, b) => a.km - b.km)
    .map(({ point }) => point);

/** The south-west and north-east corners as [lng, lat], or undefined without points. */
export const boundsOf = (
  points: Point[],
): [[number, number], [number, number]] | undefined => {
  if (points.length === 0) return undefined;
  const lats = points.map((point) => point.lat);
  const lngs = points.map((point) => point.lng);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
};
