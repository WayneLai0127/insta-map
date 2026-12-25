import { useMemo, useState } from "react";

import ImageWithSkeleton from "./ImageWithSkeleton";
import InstagramAccountSelect from "./InstagramAccountSelect";
import Map from "./Map";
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
}: {
  places: Place[];
  accounts: Account[];
}) => {
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const visiblePlaces = useMemo(
    () => filterByAccount(places, selectedAccounts),
    [places, selectedAccounts],
  );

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
      <Map places={visiblePlaces} />
    </div>
  );
};

export default PlaceMap;
