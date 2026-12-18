/** Builds a mailto: URL with an encoded subject and an optional encoded body. */
export function buildMailto(to: string, subject: string, body?: string): string {
  const params = [`subject=${encodeURIComponent(subject)}`];
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${to}?${params.join("&")}`;
}

/**
 * Hands a mailto: URL to the visitor's email app. The page stays where it is; there is no
 * completion callback. A separate function so tests can replace it (jsdom cannot navigate).
 */
export function openEmailDraft(href: string): void {
  window.location.href = href;
}
