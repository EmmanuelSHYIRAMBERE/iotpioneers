import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { contact } from "@/content/contact";
import { faqItems } from "@/content/faq";
import { newsletter } from "@/content/newsletter";
import { partners } from "@/content/partners";
import { processSteps } from "@/content/process";
import { MobileCtaBar } from "@/components/layout/MobileCtaBar";
import { NewsletterSignup } from "@/components/layout/NewsletterSignup";
import { FaqSection } from "@/components/sections/FaqSection";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { Accordion } from "@/components/ui/Accordion";
import { Reveal } from "@/components/ui/Reveal";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { openEmailDraft } from "@/lib/mailto";
import type * as mailtoModule from "@/lib/mailto";
import { THEME_STORAGE_KEY } from "@/lib/motion";

// jsdom cannot hand a mailto: URL to an email app, so the hand-off is recorded instead.
vi.mock("@/lib/mailto", async (importOriginal) => {
  const actual = await importOriginal<typeof mailtoModule>();
  return { ...actual, openEmailDraft: vi.fn() };
});

/** IntersectionObserver stand-in that lets a test report entries to every live observer. */
class ControlledIntersectionObserver {
  static instances: ControlledIntersectionObserver[] = [];
  readonly root = null;
  readonly rootMargin = "";
  readonly thresholds: readonly number[] = [];
  readonly targets = new Set<Element>();
  private readonly callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    ControlledIntersectionObserver.instances.push(this);
  }
  observe(target: Element): void {
    this.targets.add(target);
  }
  unobserve(target: Element): void {
    this.targets.delete(target);
  }
  disconnect(): void {
    this.targets.clear();
  }
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
  /** Reports one entry to every observer watching `target`. */
  static report(target: Element, isIntersecting: boolean, top = 0): void {
    for (const observer of ControlledIntersectionObserver.instances) {
      if (!observer.targets.has(target)) continue;
      const entry = {
        target,
        isIntersecting,
        boundingClientRect: { top } as DOMRectReadOnly,
      } as IntersectionObserverEntry;
      observer.callback([entry], observer);
    }
  }
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  ControlledIntersectionObserver.instances = [];
  document.documentElement.removeAttribute("data-theme");
  window.localStorage.clear();
});

describe("Accordion (WAI-ARIA APG accordion pattern)", () => {
  const items = [
    { id: "a", title: "First question", content: <p>First answer</p> },
    { id: "b", title: "Second question", content: <p>Second answer</p> },
    { id: "c", title: "Third question", content: <p>Third answer</p> },
  ];

  it("ties each button to its region and starts with the default item open", () => {
    render(<Accordion items={items} idPrefix="t" defaultOpen={["a"]} />);
    const first = screen.getByRole("button", { name: "First question" });
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(first).toHaveAttribute("aria-controls", "t-a-panel");
    const region = screen.getByRole("region", { name: "First question" });
    expect(region).toHaveAttribute("id", "t-a-panel");
    expect(region).toBeVisible();
    // Collapsed answers are out of the accessibility tree.
    expect(screen.getByRole("button", { name: "Second question" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByRole("region", { name: "Second question" })).toBeNull();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
  });

  it("toggles with Enter and Space, and moves focus with the arrow keys, Home and End", async () => {
    const user = userEvent.setup();
    render(<Accordion items={items} idPrefix="t" />);
    const [first, second, third] = screen.getAllByRole("button");
    if (!first || !second || !third) throw new Error("expected three buttons");
    first.focus();
    await user.keyboard("{Enter}");
    expect(first).toHaveAttribute("aria-expanded", "true");
    await user.keyboard(" ");
    expect(first).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{ArrowDown}");
    expect(second).toHaveFocus();
    await user.keyboard("{End}");
    expect(third).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(first).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(third).toHaveFocus();
    await user.keyboard("{Home}");
    expect(first).toHaveFocus();
  });

  it("lets more than one answer stay open", async () => {
    const user = userEvent.setup();
    render(<Accordion items={items} idPrefix="t" />);
    await user.click(screen.getByRole("button", { name: "First question" }));
    await user.click(screen.getByRole("button", { name: "Third question" }));
    expect(screen.getAllByRole("region")).toHaveLength(2);
  });
});

describe("FaqSection", () => {
  it("renders every question as an h3 button and opens the first answer", () => {
    render(<FaqSection />);
    const section = screen.getByRole("region", { name: /Questions, answered/ });
    const buttons = within(section).getAllByRole("button");
    expect(buttons).toHaveLength(faqItems.length);
    expect(buttons[0]).toHaveAttribute("aria-expanded", "true");
    for (const button of buttons.slice(1)) expect(button).toHaveAttribute("aria-expanded", "false");
    expect(within(section).getByRole("link", { name: contact.email })).toHaveAttribute(
      "href",
      expect.stringMatching(/^mailto:/),
    );
  });
});

describe("ProcessSection", () => {
  it("lists the three steps in order", () => {
    render(<ProcessSection />);
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    const titles = within(list).getAllByRole("heading", { level: 3 });
    expect(titles.map((title) => title.textContent)).toEqual(processSteps.map((s) => s.title));
  });
});

describe("PartnersSection", () => {
  it("shows each partner logo with its alt text, and no invented names", () => {
    render(<PartnersSection />);
    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(partners.length);
    expect(images.map((image) => image.getAttribute("alt"))).toEqual(
      partners.map((partner) => partner.logo.alt),
    );
  });

  it("names each partner on its card, with a website link only where one is supplied", () => {
    render(<PartnersSection />);
    const names = screen.getAllByRole("heading", { level: 3 });
    expect(names.map((name) => name.textContent)).toEqual(partners.map((partner) => partner.name));
    const links = screen.queryAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      partners.flatMap((partner) => (partner.url ? [partner.url] : [])),
    );
  });
});

describe("NewsletterSignup", () => {
  beforeEach(() => {
    vi.mocked(openEmailDraft).mockClear();
  });

  it("explains an invalid address next to the field and keeps focus there", async () => {
    const user = userEvent.setup();
    render(<NewsletterSignup />);
    const input = screen.getByRole("textbox", { name: newsletter.inputLabel });
    await user.type(input, "not-an-email");
    await user.click(screen.getByRole("button", { name: newsletter.submitLabel }));
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(newsletter.invalidMessage);
    expect(input).toHaveFocus();
    expect(openEmailDraft).not.toHaveBeenCalled();
    // Typing again clears the error.
    await user.type(input, "x");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("opens an email draft to the company inbox, shows progress, then confirms", () => {
    vi.useFakeTimers();
    render(<NewsletterSignup />);
    fireEvent.change(screen.getByRole("textbox", { name: newsletter.inputLabel }), {
      target: { value: "reader@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: newsletter.submitLabel }));
    expect(openEmailDraft).toHaveBeenCalledTimes(1);
    const href = vi.mocked(openEmailDraft).mock.calls[0]?.[0] ?? "";
    expect(href.startsWith(`mailto:${contact.email}?`)).toBe(true);
    expect(href).toContain(encodeURIComponent(newsletter.subject));
    expect(href).toContain(encodeURIComponent("reader@example.com"));
    expect(screen.getByRole("button", { name: newsletter.submittingLabel })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText(newsletter.successMessage)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: newsletter.submitLabel })).toBeEnabled();
  });
});

describe("Reveal", () => {
  it("is plain markup with a capped stagger delay", () => {
    render(
      <ul>
        <Reveal as="li" index={2}>
          Two
        </Reveal>
        <Reveal as="li" index={12}>
          Twelve
        </Reveal>
      </ul>,
    );
    const two = screen.getByText("Two");
    expect(two.tagName).toBe("LI");
    expect(two).toHaveAttribute("data-reveal");
    expect(two.style.getPropertyValue("--reveal-delay")).toBe("120ms");
    // Six steps at most: index 12 waits as long as index 5.
    expect(screen.getByText("Twelve").style.getPropertyValue("--reveal-delay")).toBe("300ms");
  });

  it("is marked revealed by the shared observer once it enters the viewport, then left alone", () => {
    vi.stubGlobal("IntersectionObserver", ControlledIntersectionObserver);
    render(
      <>
        <RevealObserver />
        <Reveal>Section</Reveal>
      </>,
    );
    const element = screen.getByText("Section");
    expect(element).not.toHaveAttribute("data-revealed");
    act(() => {
      ControlledIntersectionObserver.report(element, true);
    });
    expect(element).toHaveAttribute("data-revealed");
    act(() => {
      ControlledIntersectionObserver.report(element, false);
    });
    expect(element).toHaveAttribute("data-revealed");
  });
});

describe("ThemeToggle", () => {
  it("starts on the default dark theme, stores a switch to light, and forgets it on switching back", async () => {
    const user = userEvent.setup();
    // jsdom's matchMedia stub reports a light system preference; dark is the default regardless.
    render(<ThemeToggle />);
    const toggle = screen.getByRole("button", { name: "Dark theme" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });
});

describe("MobileCtaBar", () => {
  it("stays inert until the hero has scrolled away, and steps aside for the contact section", () => {
    vi.stubGlobal("IntersectionObserver", ControlledIntersectionObserver);
    render(
      <>
        <section id="top">Hero</section>
        <section id="contact">Contact</section>
        <MobileCtaBar
          cta={{ label: "Start a Project", href: "#contact" }}
          phone={contact.phone}
          phoneDisplay={contact.phoneDisplay}
        />
      </>,
    );
    const bar = document.querySelector<HTMLElement>("[data-mobile-cta]");
    const hero = document.getElementById("top");
    const contactSection = document.getElementById("contact");
    if (!bar || !hero || !contactSection) throw new Error("missing elements");
    expect(bar).toHaveAttribute("data-visible", "false");
    expect(bar).toHaveAttribute("inert");

    act(() => {
      ControlledIntersectionObserver.report(hero, false, -900);
    });
    expect(bar).toHaveAttribute("data-visible", "true");
    expect(bar).not.toHaveAttribute("inert");
    expect(
      within(bar).getByRole("link", { name: `Call us on ${contact.phoneDisplay}` }),
    ).toHaveAttribute("href", `tel:${contact.phone}`);
    expect(within(bar).getByRole("link", { name: "Start a Project" })).toHaveAttribute(
      "href",
      "#contact",
    );

    act(() => {
      ControlledIntersectionObserver.report(contactSection, true);
    });
    expect(bar).toHaveAttribute("data-visible", "false");
    expect(bar).toHaveAttribute("inert");
  });
});
