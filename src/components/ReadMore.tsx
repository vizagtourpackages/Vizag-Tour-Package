"use client";

import { useId, useState, type ReactNode } from "react";

/** Long text starts short, with a Read more button. `collapsed` is the closed height (any CSS length). */
export default function ReadMore({
  children,
  collapsed = "7.5rem",
  light = false,
  className = "",
}: {
  children: ReactNode;
  collapsed?: string;
  light?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <div
        id={id}
        style={open ? undefined : { maxHeight: collapsed, WebkitMaskImage: "linear-gradient(#000 70%, transparent)", maskImage: "linear-gradient(#000 70%, transparent)" }}
        className="overflow-hidden"
      >
        {children}
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`mt-2 min-h-11 text-sm font-bold underline underline-offset-4 ${light ? "text-white" : "text-ocean hover:text-coral"}`}
      >
        {open ? "Show less" : "Read more"}
      </button>
    </div>
  );
}
