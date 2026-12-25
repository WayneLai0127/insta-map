import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

const Photo = ({
  src,
  alt,
  onError,
}: {
  src: string;
  alt: string;
  onError: () => void;
}) => {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1 text-sm text-muted-foreground">
        <ImageOff className="h-6 w-6" />
        Photo unavailable
      </div>
    );
  return (
    <Image
      src={src}
      alt={alt}
      fill
      // Signed URLs change on every load, so the image optimizer would never hit its cache.
      unoptimized
      className="object-cover"
      onError={() => {
        setFailed(true);
        onError();
      }}
    />
  );
};

const PhotoStrip = ({
  placeName,
  urls,
  onError,
}: {
  placeName: string;
  urls: string[];
  onError: () => void;
}) => (
  <ul
    aria-label="Photos"
    tabIndex={0}
    className="flex snap-x snap-mandatory gap-2 overflow-x-auto"
  >
    {urls.map((url, i) => (
      <li
        key={url}
        className={`relative h-40 shrink-0 snap-start overflow-hidden rounded-md bg-muted ${
          urls.length > 1 ? "w-[85%]" : "w-full"
        }`}
      >
        <Photo
          src={url}
          alt={`${placeName}, photo ${i + 1} of ${urls.length}`}
          onError={onError}
        />
      </li>
    ))}
  </ul>
);

export default PhotoStrip;
