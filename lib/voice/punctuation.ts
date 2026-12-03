/** Final safeguard for displayed editorial copy. Normal hyphens and numeric ranges stay intact. */
export function withoutLongDash(text: string): string {
  return text.replace(/\u2014/g, '-');
}
