"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { formatFans } from "@/lib/concertMath";
import ArtistAvatar from "./ArtistAvatar";

export default function ArtistAutocomplete({
  id = "artist",
  value = "",
  imageUrl = "",
  onChange,
  required = false,
  placeholder = "Start typing an artist name…",
}) {
  const listId = useId();
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const [query, setQuery] = useState(value);
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | results | empty | error
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  const emit = useCallback(
    (name, url = "") => {
      onChange?.({ name, imageUrl: url });
    },
    [onChange]
  );

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults([]);
      setStatus("idle");
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("loading");
      try {
        const res = await fetch(
          `/api/artist-search?q=${encodeURIComponent(query.trim())}&limit=5`,
          { signal: controller.signal }
        );
        const data = await res.json();
        const list = data.results || [];
        setResults(list);
        setStatus(list.length ? "results" : "empty");
        setHighlight(list.length ? 0 : -1);
      } catch (err) {
        if (err.name === "AbortError") return;
        setResults([]);
        setStatus("error");
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const pick = (item) => {
    setQuery(item.name);
    emit(item.name, item.picture || "");
    setOpen(false);
    setResults([]);
    setHighlight(-1);
  };

  const clearImage = () => {
    emit(query, "");
  };

  const handleInputChange = (e) => {
    const next = e.target.value;
    setQuery(next);
    emit(next, "");
    setOpen(true);
  };

  const handleKeyDown = (e) => {
    if (!open || status !== "results" || results.length === 0) {
      if (e.key === "Escape") setOpen(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => (h + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => (h <= 0 ? results.length - 1 : h - 1));
    } else if (e.key === "Enter" && highlight >= 0) {
      e.preventDefault();
      pick(results[highlight]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showDropdown =
    open && query.trim().length >= 2 && status !== "idle";

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="flex items-center gap-2 w-full">
        {imageUrl ? (
          <div className="relative shrink-0">
            <ArtistAvatar name={query || value} imageUrl={imageUrl} size="sm" />
            <button
              type="button"
              className="btn btn-xs btn-circle btn-ghost absolute -top-1 -right-1 bg-base-100 shadow"
              onClick={clearImage}
              aria-label="Clear artist photo"
            >
              ×
            </button>
          </div>
        ) : null}
        <input
          ref={inputRef}
          id={id}
          type="text"
          className="input input-bordered w-full"
          value={query}
          onChange={handleInputChange}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          required={required}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={listId}
          aria-autocomplete="list"
        />
      </div>

      {showDropdown ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1 w-full menu bg-base-100 border border-base-300 rounded-box shadow-xl max-h-64 overflow-y-auto p-1"
        >
          {status === "loading" ? (
            <li className="px-3 py-2 text-sm opacity-70 flex items-center gap-2">
              <span className="loading loading-spinner loading-xs" />
              Searching artists…
            </li>
          ) : null}

          {status === "empty" ? (
            <li className="px-3 py-2 text-sm opacity-70">
              No artists found. You can still type any name.
            </li>
          ) : null}

          {status === "error" ? (
            <li className="px-3 py-2 text-sm text-error">
              Could not search right now. Type the name and save anyway.
            </li>
          ) : null}

          {status === "results"
            ? results.map((item, i) => (
                <li key={item.id} role="option" aria-selected={i === highlight}>
                  <button
                    type="button"
                    className={`flex items-center gap-3 w-full ${
                      i === highlight ? "active" : ""
                    }`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(item)}
                    onMouseEnter={() => setHighlight(i)}
                  >
                    {item.picture ? (
                      <img
                        src={item.picture}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <ArtistAvatar name={item.name} imageUrl="" size="sm" />
                    )}
                    <span className="flex-1 text-left min-w-0">
                      <span className="font-medium block truncate">
                        {item.name}
                      </span>
                      {item.fans ? (
                        <span className="text-xs opacity-60">
                          {formatFans(item.fans)}
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
              ))
            : null}
        </ul>
      ) : null}
    </div>
  );
}
