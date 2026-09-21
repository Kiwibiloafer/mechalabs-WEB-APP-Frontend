import { type ClassValue, clsx } from "clsx";

/**
 * Utility to merge Tailwind + conditional class names cleanly.
 * Usage: cn("base-class", condition && "conditional-class", "other-class")
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
