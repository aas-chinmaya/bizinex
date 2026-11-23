"use client";

import { useEffect, useId, useState } from "react";
import type { FocusEvent, KeyboardEvent } from "react";
import type { LookupOption } from "../../hooks/usePurchaseLookups";
import { ui } from "../../utils/ui";

interface Props {
  label: string;
  value: string;
  options: LookupOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  disabled?: boolean;
  size?: "normal" | "small";
  placeholder?: string;
  required?: boolean;
  action?: { label: string; onClick: () => void };
  allowCustomValue?: boolean;
}

const same = (left: string, right: string) =>
  left.trim().toLocaleLowerCase() === right.trim().toLocaleLowerCase();

export default function EditableLookupField({
  label,
  value,
  options,
  onChange,
  ariaLabel,
  disabled = false,
  size = "normal",
  placeholder,
  required = false,
  action,
  allowCustomValue = true,
}: Props) {
  const listId = useId();
  const selected = options.find((option) => same(option.value, value) || same(option.label, value));
  const displayedValue = selected?.label ?? value;
  const [query, setQuery] = useState(displayedValue);
  const [isOpen, setIsOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const visibleOptions = isFiltering
    ? options.filter(
        (option) =>
          option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()) ||
          option.value.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
      )
    : options;

  useEffect(() => {
    if (label !== "Vendor" || process.env.NODE_ENV === "production") return;
    console.groupCollapsed("[Purchase vendor dropdown] Options received");
    console.log("Option count", options.length);
    console.table(options);
    console.log("Current value and matching option", {
      value,
      selectedOption: options.find(
        (option) => same(option.value, value) || same(option.label, value),
      ) ?? null,
    });
    console.groupEnd();
  }, [label, options, value]);

  const selectOption = (option: LookupOption) => {
    if (label === "Vendor" && process.env.NODE_ENV !== "production") {
      console.debug("[Purchase vendor dropdown] Selected vendor", option);
    }
    setQuery(option.label);
    setIsFiltering(false);
    setIsOpen(false);
    setActiveIndex(-1);
    onChange(option.value);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsOpen(false);
      setIsFiltering(false);
      setActiveIndex(-1);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      setIsFiltering(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      setIsFiltering(true);
      setActiveIndex((current) => {
        if (visibleOptions.length === 0) return -1;
        if (event.key === "ArrowDown") return Math.min(current + 1, visibleOptions.length - 1);
        return current <= 0 ? visibleOptions.length - 1 : current - 1;
      });
      return;
    }
    if (event.key === "Enter" && isOpen && activeIndex >= 0) {
      const option = visibleOptions[activeIndex];
      if (option) {
        event.preventDefault();
        selectOption(option);
      }
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-1.5" onBlur={handleBlur}>
      <span className={`${ui.label} truncate`} title={label}>
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      <div className="relative">
        <input
          className={`${size === "small" ? ui.inputSm : ui.input} pr-8`}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-label={ariaLabel ?? label}
          value={isOpen ? query : displayedValue}
          placeholder={placeholder}
          autoComplete="off"
          disabled={disabled}
          onFocus={() => {
            setQuery("");
            setIsFiltering(false);
            setActiveIndex(-1);
            setIsOpen(true);
          }}
          onClick={() => {
            if (!isOpen) {
              setQuery("");
              setIsFiltering(false);
              setActiveIndex(-1);
              setIsOpen(true);
            }
          }}
          onChange={(event) => {
            const nextQuery = event.target.value;
            setQuery(nextQuery);
            setIsFiltering(true);
            setIsOpen(true);
            setActiveIndex(-1);
            const option = options.find(
              (candidate) => same(candidate.label, nextQuery) || same(candidate.value, nextQuery),
            );
            if (option) onChange(option.value);
            else if (allowCustomValue) onChange(nextQuery);
          }}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          aria-label={`Show ${label} options`}
          className="absolute inset-y-0 right-0 flex w-8 items-center justify-center text-slate-500"
          disabled={disabled}
          tabIndex={-1}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            const nextOpen = !isOpen;
            setQuery(nextOpen ? "" : displayedValue);
            setIsFiltering(false);
            setActiveIndex(-1);
            setIsOpen(nextOpen);
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="size-4">
            <path
              fillRule="evenodd"
              d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z"
              clipRule="evenodd"
            />
          </svg>
        </button>
        {isOpen && (
          <div
            className="absolute z-50 mt-1 max-h-56 w-full overflow-auto rounded-md border border-slate-200 bg-white shadow-lg"
          >
            {action && (
              <button
                type="button"
                className="block w-full border-b border-slate-100 px-3 py-2 text-left text-sm font-medium text-primary hover:bg-slate-50"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setIsOpen(false);
                  setIsFiltering(false);
                  setActiveIndex(-1);
                  action.onClick();
                }}
              >
                + {action.label}
              </button>
            )}
            <div id={listId} role="listbox" className="py-1">
              {visibleOptions.length ? (
                visibleOptions.map((option, index) => (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    className={`block w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 ${
                      index === activeIndex ? "bg-slate-100" : ""
                    }`}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectOption(option)}
                  >
                    {option.label}
                  </button>
                ))
              ) : (
                <p className="px-3 py-2 text-sm text-slate-500">
                  No matching choices.{allowCustomValue ? " You can enter a custom value." : ""}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
