"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { formatDate } from "@/lib/format";

/** "05/01/2027" -> "2027-01-05", or "" when it is not a real date. */
function toIso(text: string) {
  const m = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return "";
  const [, d, mo, y] = m;
  const date = new Date(Date.UTC(+y, +mo - 1, +d));
  return date.getUTCDate() === +d && date.getUTCMonth() === +mo - 1 ? `${y}-${mo}-${d}` : "";
}

const toText = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? formatDate(iso) : "");

/**
 * Date field that always reads dd/mm/yyyy (the browser's own date box follows the device language).
 * Type the digits, or use the calendar button. `value` and `onChange` use yyyy-mm-dd.
 */
export default function DateInput({
  value,
  onChange,
  min,
  required,
  readOnly,
  id,
  name,
  className = "",
  wrapperClassName = "",
  "aria-label": ariaLabel,
}: {
  value: string;
  onChange: (iso: string) => void;
  min?: string;
  required?: boolean;
  readOnly?: boolean;
  id?: string;
  name?: string;
  className?: string;
  wrapperClassName?: string;
  "aria-label"?: string;
}) {
  const [text, setText] = useState(() => toText(value));
  const ref = useRef<HTMLInputElement>(null);

  // follow changes made outside the field (e.g. the end date filled from the start date)
  useEffect(() => {
    setText((current) => (toIso(current) === value ? current : value ? toText(value) : current.length === 10 ? "" : current));
  }, [value]);

  useEffect(() => {
    const iso = toIso(text);
    ref.current?.setCustomValidity(text && !iso ? "Enter the date as dd/mm/yyyy" : iso && min && iso < min ? `Choose ${formatDate(min)} or later` : "");
  }, [text, min]);

  const type = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 8);
    const next = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
    setText(next);
    onChange(toIso(next));
  };

  return (
    <span className={`relative flex min-w-0 items-center ${wrapperClassName}`}>
      <input
        ref={ref}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="dd/mm/yyyy"
        aria-label={ariaLabel}
        required={required}
        readOnly={readOnly}
        value={text}
        onChange={(e) => type(e.target.value)}
        className={`${className} w-full ${readOnly ? "" : "pr-11"}`}
      />
      {/* the value sent with admin forms is yyyy-mm-dd */}
      {name && <input type="hidden" name={name} value={toIso(text)} />}
      {!readOnly && (
        <span className="absolute right-1 grid size-10 place-items-center text-coral">
          <CalendarDays size={18} aria-hidden />
          <input
            type="date"
            aria-label="Open calendar"
            tabIndex={-1}
            min={min}
            value={value}
            onClick={(e) => {
              try {
                e.currentTarget.showPicker?.();
              } catch {}
            }}
            onChange={(e) => {
              setText(toText(e.target.value));
              onChange(e.target.value);
            }}
            className="absolute inset-0 !min-h-0 cursor-pointer opacity-0"
          />
        </span>
      )}
    </span>
  );
}
