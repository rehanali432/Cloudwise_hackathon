"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Accessible segmented tab control with WAI-ARIA arrow-key navigation.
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
  const tabRefs = useRef([]);
  const activeValue = value !== undefined ? value : internalValue;

  function handleSelect(nextValue) {
    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
  }

  function handleKeyDown(event, index) {
    if (!items.length) return;
    let nextIndex = null;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % items.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = items.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      handleSelect(items[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  const activeItem = items.find((item) => item.id === activeValue) ?? items[0];

  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        aria-orientation="horizontal"
        className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-200/90 bg-slate-100/90 p-1"
      >
        {items.map((item, index) => {
          const isActive = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => handleSelect(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-all duration-150 cursor-pointer whitespace-nowrap",
                isActive
                  ? "bg-white text-[#111827] shadow-[0_1px_2px_rgba(11,16,32,0.06)] ring-1 ring-slate-200/70"
                  : "text-[#64748B] hover:text-[#111827]"
              )}
            >
              <span>{item.label}</span>
              {item.badge ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none",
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
        <div role="tabpanel" className="mt-5">
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
