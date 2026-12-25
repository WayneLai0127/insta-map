import { Star } from "lucide-react";

const MAX = 5;

const Stars = ({ value }: { value: number }) => (
  <span role="img" aria-label={`${value} out of ${MAX} stars`} className="flex">
    {Array.from({ length: MAX }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < value
            ? "fill-amber-400 text-amber-500"
            : "fill-slate-200 text-slate-300"
        }`}
      />
    ))}
  </span>
);

export default Stars;
