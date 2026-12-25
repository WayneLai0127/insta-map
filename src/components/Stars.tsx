import { Star } from "lucide-react";

const MAX = 5;

const Stars = ({ value }: { value: number }) => {
  // The database column accepts any integer.
  const stars = Math.min(MAX, Math.max(0, value));
  return (
    <span
      role="img"
      aria-label={`${stars} out of ${MAX} stars`}
      className="flex"
    >
      {Array.from({ length: MAX }, (_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < stars
              ? "fill-amber-400 text-amber-500"
              : "fill-slate-200 text-slate-300"
          }`}
        />
      ))}
    </span>
  );
};

export default Stars;
