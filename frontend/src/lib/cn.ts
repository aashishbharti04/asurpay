/**
 * Tiny class-name combiner — joins truthy class values into one string.
 * (A dependency-free stand-in for `clsx`.)
 */
export type ClassValue = string | number | false | null | undefined;

export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ');
}
