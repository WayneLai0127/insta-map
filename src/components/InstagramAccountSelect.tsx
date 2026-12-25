import type { JSX } from "react";
import Select from "react-select";

export type OptionType = {
  value: string;
  label: JSX.Element;
};

const InstagramAccountSelect = ({
  options,
  selectedValues,
  onChange,
}: {
  options: OptionType[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
}) => (
  <Select
    id="instagramAccount"
    instanceId="instagramAccount"
    aria-label="Filter by account"
    placeholder="All accounts"
    onChange={(selected) => onChange(selected.map((option) => option.value))}
    value={options.filter((option) => selectedValues.includes(option.value))}
    options={options}
    isMulti
  />
);

export default InstagramAccountSelect;
