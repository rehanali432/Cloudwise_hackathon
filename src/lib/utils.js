import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS class names conditionally without style conflicts.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Formats plain numbers using the Indian numbering system (en-IN).
 */
export function formatIndianNumber(value, fractionDigits = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/**
 * Formats rupee amounts cleanly for chart axes in Indian numbering units.
 */
export function formatCompactInr(value) {
  const num = Number(value) || 0;
  if (Math.abs(num) >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`;
  }
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}
