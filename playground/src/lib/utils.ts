import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merges conditional classes so caller utilities override component defaults.
 * @param inputs - Class names and conditional values accepted by clsx.
 * @returns Tailwind classes with conflicting utilities resolved.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
