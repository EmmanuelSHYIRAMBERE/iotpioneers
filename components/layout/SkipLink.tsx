/** First focusable element on the page; visible only when focused. */
export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only-focusable fixed top-2 left-2 z-[100] inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-sans text-small font-semibold text-on-accent shadow-md"
    >
      Skip to main content
    </a>
  );
}
