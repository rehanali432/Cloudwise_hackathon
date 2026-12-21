"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Accessible segmented tab control with controlled or uncontrolled active key.
 */
export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  className,
}) {
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? items[0]?.id ?? ""
  );
  const activeValue = value !== undefined ? value : internalValue;

  function handleSelect(nextValue) {
    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
  }

  const activeItem = items.find((item) => item.id === activeValue) ?? items[0];

  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        aria-orientation="horizontal"
        className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-100/80 p-1"
      >
        {items.map((item) => {
          const isActive = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelect(item.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all duration-150 cursor-pointer whitespace-nowrap",
                isActive
                  ? "bg-white text-[#111827] shadow-2xs"
                  : "text-[#64748B] hover:text-[#111827]"
              )}
            >
              {item.label}
              {item.badge ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-mono text-[10px]",
                    isActive
                      ? "bg-blue-50 text-[#2563EB]"
                      : "bg-slate-200/80 text-slate-600"
                  )}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {activeItem?.content ? (
        <div role="tabpanel" className="mt-4">
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
