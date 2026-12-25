import { useEffect, useState } from "react";

const DELAY_MS = 300;
// Half-typed Chinese or Japanese matches nothing, so give it more time. Do not
// wait for the end: Android keyboards treat every word as unfinished.
const COMPOSING_DELAY_MS = 1000;

/** Keeps the typed text locally and reports it once typing pauses. */
const SearchInput = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => {
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  const [sent, setSent] = useState(value);
  const [composing, setComposing] = useState(false);

  // Follow changes from outside, but not the echo of what was typed here.
  if (value !== seen) {
    setSeen(value);
    if (value !== sent) {
      setText(value);
      setSent(value);
    }
  }

  useEffect(() => {
    const search = text.trim();
    if (search === value) return;
    const timer = setTimeout(
      () => {
        setSent(search);
        onChange(search);
      },
      composing ? COMPOSING_DELAY_MS : DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [text, value, composing, onChange]);

  return (
    <input
      type="search"
      aria-label="Search places"
      placeholder="Search places"
      maxLength={100}
      value={text}
      onChange={(event) => setText(event.target.value)}
      onCompositionStart={() => setComposing(true)}
      onCompositionEnd={() => setComposing(false)}
      className="h-[38px] w-full min-w-0 rounded border border-[#ccc] bg-white px-2"
    />
  );
};

export default SearchInput;
