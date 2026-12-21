import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS class names conditionally without style conflicts.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
