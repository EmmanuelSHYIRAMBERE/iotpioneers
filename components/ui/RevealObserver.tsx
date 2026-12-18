"use client";

import { useEffect } from "react";

const PENDING = "[data-reveal]:not([data-revealed])";

/**
 * One IntersectionObserver for every `<Reveal>` on the page (mounted once in app/layout.tsx).
 * Each element is marked `data-revealed` the first time it comes within 48px of the viewport's
 * bottom edge, then left alone: reveals run once and never reverse. Elements added later (shop
 * category changes, lazily mounted parts) are picked up by a MutationObserver.
 */
export function RevealObserver() {
  useEffect(() => {
    const reveal = (element: Element): void => {
      element.setAttribute("data-revealed", "");
    };

    if (typeof IntersectionObserver === "undefined") {
      document.querySelectorAll(PENDING).forEach(reveal);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -48px 0px", threshold: 0 },
    );

    const observeWithin = (scope: ParentNode): void => {
      scope.querySelectorAll(PENDING).forEach((element) => {
        io.observe(element);
      });
    };
    observeWithin(document);

    const mo = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(PENDING)) io.observe(node);
          observeWithin(node);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
