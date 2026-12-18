import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/layout/Footer";
import { PathsSection } from "@/components/sections/PathsSection";
import { FeatureList } from "@/components/ui/FeatureList";
import { pathCards, pathHeading } from "@/content/pathTable";
import { socialLinks } from "@/content/social";
import { Activity, Plug } from "lucide-react";

// The comparison table these tests used to cover became three choice cards in the second
// improvement pass; the same guarantees are checked on the cards.
describe("PathsSection (Which do you need?)", () => {
  it("offers one card per offering as a labelled radio group, nothing chosen at first", () => {
    render(<PathsSection />);
    const group = screen.getByRole("group", { name: pathHeading.groupLabel });
    expect(within(group).getAllByRole("radio")).toHaveLength(pathCards.length);
    for (const card of pathCards) {
      expect(within(group).getByRole("radio", { name: card.title })).not.toBeChecked();
    }
  });

  it("chooses a card from a click on its heading, one card at a time", async () => {
    const user = userEvent.setup();
    render(<PathsSection />);
    const [first, second] = pathCards;
    if (!first || !second) throw new Error("Expected at least two path cards");
    await user.click(screen.getByText(first.title));
    expect(screen.getByRole("radio", { name: first.title })).toBeChecked();
    await user.click(screen.getByText(second.title));
    expect(screen.getByRole("radio", { name: second.title })).toBeChecked();
    expect(screen.getByRole("radio", { name: first.title })).not.toBeChecked();
  });

  it("gives every CTA an accessible name that names its destination", () => {
    render(<PathsSection />);
    for (const card of pathCards) {
      const name = card.external
        ? `${card.ctaAccessibleName} (opens in a new tab)`
        : card.ctaAccessibleName;
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", card.href);
    }
    expect(screen.queryByRole("link", { name: /^learn more$/i })).toBeNull();
  });
});

describe("FeatureList (card system, issue 23)", () => {
  it("renders a numbered row of cards with the gold top bar", () => {
    render(
      <FeatureList
        items={[
          { id: "a", title: "Connect", text: "One line.", icon: Plug, verified: false },
          { id: "b", title: "Monitor", text: "One line.", icon: Activity, verified: false },
        ]}
      />,
    );
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("02")).toBeInTheDocument();
    expect(list.querySelectorAll(".card-topbar")).toHaveLength(2);
  });
});

describe("Footer", () => {
  it("names every social link and says it opens in a new tab", () => {
    render(<Footer />);
    const social = screen.getByRole("list", { name: "Social media" });
    const links = within(social).getAllByRole("link");
    expect(links).toHaveLength(socialLinks.length);
    socialLinks.forEach((item, index) => {
      expect(links[index]).toHaveAccessibleName(`${item.label} (opens in a new tab)`);
    });
  });

  it("computes the copyright year and never shows a placeholder", () => {
    render(<Footer />);
    const year = String(new Date().getFullYear());
    expect(screen.getByText(new RegExp(`© ${year}`))).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/\{year\}/);
  });

  it("keeps the product link icon on the same line as the last word (issue 34)", () => {
    render(<Footer />);
    const products = screen.getByRole("navigation", { name: "Products" });
    const link = within(products).getByRole("link", { name: /IoT Pioneers Shop/ });
    const group = link.querySelector(".whitespace-nowrap");
    expect(group?.textContent).toBe(`Shop${String.fromCharCode(160)}`);
    expect(group?.querySelector("svg")).not.toBeNull();
  });

  it("has four columns: brand, Company, Products and Contact, plus Back to top", () => {
    render(<Footer />);
    expect(screen.getByRole("navigation", { name: "Company" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Products" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Contact" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back to top" })).toBeInTheDocument();
  });
});
