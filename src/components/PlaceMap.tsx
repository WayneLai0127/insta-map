import { useCallback, useMemo, useState } from "react";

import ImageWithSkeleton from "./ImageWithSkeleton";
import InstagramAccountSelect from "./InstagramAccountSelect";
import Map from "./Map";
import PlaceCard from "./PlaceCard";
import { filterByAccount, type Account, type Place } from "~/utils/places";

const AccountLabel = ({ account }: { account: Account }) => (
  <div className="flex items-center gap-2">
    <ImageWithSkeleton
      src={account.profileImage}
      alt=""
      width={20}
      height={20}
    />
    <span>{account.name}</span>
  </div>
);

const PlaceMap = ({
  places,
  accounts,
  onImageError,
}: {
  places: Place[];
  accounts: Account[];
  onImageError: () => void;
}) => {
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const visiblePlaces = useMemo(
    () => filterByAccount(places, selectedAccounts),
    [places, selectedAccounts],
  );

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selectedPlace = visiblePlaces.find((place) => place.id === selectedId);
  // Forget a place that was filtered out, or its card would reopen with the filter off.
  if (selectedId !== null && !selectedPlace) setSelectedId(null);
  const closeCard = useCallback(() => setSelectedId(null), []);

  return (
    <div className="relative h-full">
      <InstagramAccountSelect
        options={accounts.map((account) => ({
          value: account.name,
          label: <AccountLabel account={account} />,
        }))}
        selectedValues={selectedAccounts}
        onChange={(options) =>
          setSelectedAccounts(options.map((option) => option.value))
        }
      />
      <Map
        places={visiblePlaces}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      {selectedPlace && (
        <PlaceCard
          key={selectedPlace.id}
          place={selectedPlace}
          avatar={
            accounts.find((account) => account.name === selectedPlace.author)
              ?.profileImage
          }
          onClose={closeCard}
          onImageError={onImageError}
        />
      )}
    </div>
  );
};

export default PlaceMap;
