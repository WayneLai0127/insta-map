import ImageWithSkeleton from "./ImageWithSkeleton";
import InstagramAccountSelect from "./InstagramAccountSelect";
import SearchInput from "./SearchInput";
import { STAR_CHOICES, type Filters } from "~/utils/filters";
import type { Account } from "~/utils/places";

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

const FilterPanel = ({
  accounts,
  filters,
  shown,
  total,
  onChange,
  onClear,
}: {
  accounts: Account[];
  filters: Filters;
  shown: number;
  total: number;
  onChange: (changes: Partial<Filters>) => void;
  onClear: () => void;
}) => (
  <search className="absolute inset-x-3 top-3 z-10 space-y-2 rounded-lg bg-card p-3 shadow-lg md:left-auto md:right-5 md:top-5 md:w-80">
    <div className="flex gap-2">
      <SearchInput
        value={filters.search}
        onChange={(search) => onChange({ search })}
      />
      <select
        aria-label="Minimum stars"
        value={filters.minStars}
        onChange={(event) => onChange({ minStars: Number(event.target.value) })}
        className="h-[38px] shrink-0 rounded border border-[#ccc] bg-white px-2"
      >
        <option value={0}>Any rating</option>
        {STAR_CHOICES.map((stars) => (
          <option key={stars} value={stars}>
            {stars === 5 ? "5 stars" : `${stars}+ stars`}
          </option>
        ))}
      </select>
    </div>
    <InstagramAccountSelect
      options={accounts.map((account) => ({
        value: account.name,
        label: <AccountLabel account={account} />,
      }))}
      selectedValues={filters.accounts}
      onChange={(names) => onChange({ accounts: names })}
    />
    <div className="min-h-6 flex items-center justify-between text-sm">
      <p aria-live="polite" className="text-muted-foreground">
        {shown === total ? "" : `${shown} of `}
        {total} {total === 1 ? "place" : "places"}
      </p>
      {(filters.search ||
        filters.minStars > 0 ||
        filters.accounts.length > 0) && (
        <button type="button" onClick={onClear} className="underline">
          Clear filters
        </button>
      )}
    </div>
  </search>
);

export default FilterPanel;
