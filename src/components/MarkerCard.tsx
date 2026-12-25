import type { Place } from "~/utils/places";

const MarkerCard = ({ place }: { place: Place }) => {
  return (
    <div
      className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transform rounded bg-white p-4 shadow-md"
      style={{ marginTop: "-75px" }}
    >
      <h2 className="text-xl font-semibold">{place.name}</h2>
      <p className="text-gray-700">{place.review}</p>
    </div>
  );
};

export default MarkerCard;
