import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { hero } from "../../content/hero";
import { videos, videosHeading } from "../../content/videos";

const IOTDATAHUB = "https://www.iotdatahub.rw/";
const SHOP = "https://iotpioneersshop.com/";

function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test.describe("page", () => {
  test("loads with one h1, landmarks and no console errors", async ({ page }) => {
    const errors = trackConsoleErrors(page);
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(hero.lineOneLead);
    await expect(page.locator("main#main-content")).toBeVisible();
    await expect(page.locator("footer")).toBeAttached();
    await page.waitForTimeout(1500);
    expect(errors).toEqual([]);
  });

  test("sections appear in the specified order", async ({ page }) => {
    await page.goto("/");
    const ids = await page
      .locator("main > section[id], main > div > section[id]")
      .evaluateAll((nodes) => nodes.map((n) => n.id));
    // UI redesign order: hero, about, partners, why, solutions, the videos, how we work, the product
    // showcase, shop, comparison, FAQ, closing CTA.
    expect(ids).toEqual([
      "top",
      "about",
      "partners",
      "why",
      "solutions",
      "videos",
      "process",
      "iotdatahub",
      "shop",
      "paths",
      "faq",
      "contact",
    ]);
  });

  test("external product links open the fixed URLs in a new tab", async ({ page }) => {
    await page.goto("/");
    for (const href of [IOTDATAHUB, SHOP]) {
      const links = page.locator(`a[href="${href}"]`);
      expect(await links.count()).toBeGreaterThan(0);
      for (const link of await links.all()) {
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      }
    }
  });

  test("no link points to a bare #", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('a[href="#"]')).toHaveCount(0);
  });

  test("every in-page anchor has a target", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page
      .locator('a[href^="#"]')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href") ?? ""));
    for (const href of new Set(hrefs)) {
      await expect(page.locator(href), href).toHaveCount(1);
    }
  });

  test("the dashboard shows one disclaimer caption and no demo badge", async ({ page }) => {
    await page.goto("/#iotdatahub");
    await expect(
      page.getByRole("group", { name: "IoTDataHub demo dashboard with simulated data" }),
    ).toBeVisible({ timeout: 20_000 });
    // Improvement run 2: the badge is removed; the caption under the frame is the disclaimer.
    await expect(page.getByRole("button", { name: /Simulated demo data/ })).toHaveCount(0);
    await expect(
      // One caption under the frame (audit issue 22 merged the two disclaimers into it).
      page.getByText("Dashboard shown with simulated data for illustration."),
    ).toBeVisible();
  });
});

test.describe("navigation", () => {
  test("desktop products dropdown works with the keyboard", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop only");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const trigger = page
      .getByRole("navigation", { name: "Main" })
      .getByRole("button", { name: "Products" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();
  });

  test("mobile menu traps focus, closes on Escape and returns focus", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const button = page.getByRole("button", { name: "Open menu" });
    await button.click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
  });
});

test.describe("shop", () => {
  test("category tabs filter and an empty category shows the empty state", async ({ page }) => {
    await page.goto("/#shop");
    await page.getByRole("tab", { name: "Displays" }).click();
    await expect(page.getByRole("tab", { name: "Displays" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.getByRole("tab", { name: "Solar & Batteries" }).click();
    await expect(page.getByText("No highlighted products in this category yet.")).toBeVisible();
  });

  for (const state of ["loading", "error", "empty"] as const) {
    test(`forced ${state} state renders (preview builds only)`, async ({ page }) => {
      await page.goto(`/?shopState=${state}#shop`);
      const shop = page.locator("#shop");
      // The forced state is read from the URL after hydration; allow for slow machines.
      const timeout = 20_000;
      if (state === "loading")
        await expect(shop.getByRole("status", { name: "Loading products" }).first()).toBeVisible({
          timeout,
        });
      if (state === "error")
        await expect(shop.getByRole("alert")).toContainText(
          "We couldn't load products right now.",
          { timeout },
        );
      if (state === "empty")
        await expect(shop.getByText("No highlighted products in this category yet.")).toBeVisible({
          timeout,
        });
    });
  }
});

test.describe("layout", () => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`no horizontal overflow at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe("accessibility", () => {
  test("axe finds no violations on the page", async ({ page }) => {
    // A full-page axe scan is slow on low-powered machines.
    test.setTimeout(90_000);
    await page.goto("/");
    // Let entrance animations settle so contrast is measured on final colours.
    await page.waitForTimeout(2500);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      // Unverified content markers exist only in preview builds.
      .exclude(".verify-tag")
      .analyze();
    expect(
      results.violations.map(
        (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
      ),
    ).toEqual([]);
  });
});

test.describe("design audit batch 1", () => {
  test("no raw [VERIFY: ...] placeholder is rendered (issue 12)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("body")).not.toContainText("[VERIFY:");
    const alts = await page
      .locator("img[alt]")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("alt") ?? ""));
    expect(alts.filter((alt) => alt.includes("[VERIFY:"))).toEqual([]);
  });

  test("section titles use the display scale, not body size (issue 3)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    for (const id of [
      "solutions-title",
      "iotdatahub-title",
      "shop-title",
      "why-title",
      "contact-title",
    ]) {
      const size = await page
        .locator(`#${id}`)
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(size, id).toBeGreaterThanOrEqual(36);
    }
  });

  test("hero starts below the navbar and fits above the fold at 1366x768 (issues 7, 8)", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Desktop layout");
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/");
    await page.waitForTimeout(2500);
    const header = await page.locator("header").first().boundingBox();
    const eyebrow = await page.locator("#top .eyebrow").first().boundingBox();
    const chips = await page.getByRole("list", { name: "Our products" }).boundingBox();
    expect(header && eyebrow && chips).toBeTruthy();
    if (!header || !eyebrow || !chips) return;
    expect(eyebrow.y).toBeGreaterThanOrEqual(header.y + header.height);
    expect(chips.y + chips.height).toBeLessThanOrEqual(768);
  });

  for (const width of [1366, 1440]) {
    test(`dashboard is not clipped at ${String(width)}px (issue 18)`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "Desktop layout");
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#iotdatahub");
      const frame = page.getByRole("group", {
        name: "IoTDataHub demo dashboard with simulated data",
      });
      await expect(frame).toBeVisible({ timeout: 20_000 });
      const clipped = await frame.evaluate((root) => {
        const box = root.getBoundingClientRect();
        const out: string[] = [];
        if (box.right > document.documentElement.clientWidth + 0.5) out.push("frame past viewport");
        root.querySelectorAll<HTMLElement>("*").forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.right > box.right + 0.5)
            out.push(`${el.tagName.toLowerCase()} ${el.className.toString().slice(0, 40)}`);
        });
        return out;
      });
      expect(clipped).toEqual([]);
    });
  }

  test("no preview banner is rendered (removed at the owner's request)", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("complementary", { name: "Preview build notice" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Preview build:/ })).toHaveCount(0);
  });

  test("hero with reduced motion emulated looks finished", async ({ browser }, testInfo) => {
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForTimeout(1000);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await testInfo.attach("hero-reduced-motion-1440", {
      body: await page.locator("#top").screenshot(),
      contentType: "image/png",
    });
    await context.close();
  });
});

test.describe("design audit batch 1 follow-ups", () => {
  test("the empty space where two sections meet stays near 200px at 1440 (issue 6)", async ({
    browser,
    isMobile,
  }, testInfo) => {
    test.skip(isMobile, "Desktop layout");
    test.setTimeout(60_000);
    // Reduced motion: every element sits in its final place and the story is not pinned.
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    await page.goto("/");
    // Walk the page so lazy parts mount before measuring.
    for (let y = 0; y < 14_000; y += 700) {
      await page.evaluate((top) => {
        window.scrollTo(0, top);
      }, y);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(800);
    const gaps = await page.evaluate(() => {
      const order = [
        "#top",
        "#about",
        "#partners",
        "#why",
        "#solutions",
        "#videos",
        "#process",
        "#iotdatahub",
        "#shop",
        "#paths",
        "#faq",
        "#contact",
        "footer",
      ];
      const MEDIA = new Set(["IMG", "SVG", "CANVAS", "VIDEO", "INPUT", "BUTTON"]);
      const contentRects = (root: Element): DOMRect[] => {
        const rects: DOMRect[] = [];
        root.querySelectorAll("*").forEach((el) => {
          // Decorative layers are skipped, except the Solutions capability panel: it is visible
          // content that fills its column, hidden from assistive technology only because the
          // list beside it carries the same text.
          const panel = el.closest("[data-solutions-panel]");
          if (el.closest('[aria-hidden="true"]') && !panel) return;
          const media = MEDIA.has(el.tagName.toUpperCase());
          const leafText = el.children.length === 0 && (el.textContent ?? "").trim() !== "";
          if (!media && !leafText) return;
          const style = getComputedStyle(el);
          if (style.visibility === "hidden" || style.display === "none") return;
          const r = el.getBoundingClientRect();
          if (r.width <= 1 || r.height <= 1) return;
          rects.push(r);
        });
        return rects;
      };
      const out: { join: string; gap: number }[] = [];
      for (let i = 0; i < order.length - 1; i += 1) {
        const a = document.querySelector(order[i] ?? "");
        const b = document.querySelector(order[i + 1] ?? "");
        if (!a || !b) continue;
        const last = Math.max(...contentRects(a).map((r) => r.bottom));
        const first = Math.min(...contentRects(b).map((r) => r.top));
        out.push({
          join: `${order[i] ?? ""} → ${order[i + 1] ?? ""}`,
          gap: Math.round(first - last),
        });
      }
      return out;
    });
    await testInfo.attach("section-gaps-1440.json", {
      body: JSON.stringify(gaps, null, 2),
      contentType: "application/json",
    });
    expect(gaps.length).toBe(12);
    for (const { join, gap } of gaps) expect(gap, join).toBeLessThanOrEqual(210);
    await context.close();
  });

  test("no solution row title wraps at 1024px", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop layout");
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto("/#solutions");
    const titles = page.locator("#solutions h3 button span.font-display");
    await expect(titles.first()).toBeVisible();
    const wrapped = await titles.evaluateAll((nodes) =>
      nodes
        .filter(
          (node) =>
            node.getBoundingClientRect().height >
            parseFloat(getComputedStyle(node).lineHeight) * 1.5,
        )
        .map((node) => node.textContent),
    );
    expect(wrapped).toEqual([]);
  });

  test("tablet IoTDataHub: inactive steps keep readable text, chart and alerts show data from the start", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Tablet layout");
    await page.setViewportSize({ width: 900, height: 1000 });
    await page.goto("/#iotdatahub-demo");
    const frame = page.getByRole("group", {
      name: "IoTDataHub demo dashboard with simulated data",
    });
    await expect(frame).toBeVisible({ timeout: 20_000 });
    // Before the "visualise" step: the chart already has lines and the alert feed has an alert.
    const early = await frame.evaluate((root) => ({
      lines: [...root.querySelectorAll("figure svg path")].filter(
        (p) => (p.getAttribute("d") ?? "").length > 10,
      ).length,
      alerts: root.querySelectorAll("ul li .text-warning").length,
    }));
    expect(early.lines).toBeGreaterThan(0);
    expect(early.alerts).toBeGreaterThan(0);

    // Once a step is current, every other step's text still meets 4.5:1 on navy, with no opacity dimming.
    await expect(page.locator('#iotdatahub-demo ol li[aria-current="step"]')).toHaveCount(1, {
      timeout: 10_000,
    });
    const failures = await page.locator("#iotdatahub-demo ol li").evaluateAll((items) => {
      const lum = (rgb: number[]): number => {
        const [r = 0, g = 0, b = 0] = rgb.map((v) => {
          const c = v / 255;
          return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const navy = lum([10, 16, 32]);
      const bad: string[] = [];
      for (const item of items) {
        if (parseFloat(getComputedStyle(item).opacity) < 1)
          bad.push(`opacity on ${item.textContent?.slice(0, 20) ?? ""}`);
        item.querySelectorAll("p, h3").forEach((el) => {
          if (el.classList.contains("sr-only")) return;
          const rgb = (getComputedStyle(el).color.match(/\d+(\.\d+)?/g) ?? [])
            .slice(0, 3)
            .map(Number);
          const ratio = (lum(rgb) + 0.05) / (navy + 0.05);
          if (ratio < 4.5) bad.push(`${el.tagName} ${ratio.toFixed(2)}:1`);
        });
      }
      return bad;
    });
    expect(failures).toEqual([]);
  });
});

test.describe("completion run", () => {
  test("the hero globe runs, then pauses when scrolled off screen", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop layout");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const globeHost = page.locator("[data-globe-state]").first();
    await expect(globeHost).toHaveAttribute("data-globe-state", "running", { timeout: 20_000 });
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight / 2);
    });
    await expect(globeHost).toHaveAttribute("data-globe-state", "paused", { timeout: 10_000 });
  });

  test("system reduced motion: the globe shows its still frame and the hero is finished", async ({
    browser,
  }, testInfo) => {
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    await page.goto("/");
    // UI redesign: all motion stops under reduced motion, so the globe paints one still frame
    // (Kigali facing, arcs drawn) instead of the earlier slow turn.
    await expect(page.locator("[data-globe-state]").first()).toHaveAttribute(
      "data-globe-state",
      "static",
      {
        timeout: 20_000,
      },
    );
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await testInfo.attach("hero-reduced-motion-globe-1440", {
      body: await page.screenshot(),
      contentType: "image/png",
    });
    await context.close();
  });

  test("shop pill filters work with the keyboard", async ({ page }) => {
    await page.goto("/#shop");
    const tabs = page.getByRole("tablist").first();
    const first = tabs.getByRole("tab").first();
    await first.focus();
    await expect(first).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowRight");
    const second = tabs.getByRole("tab").nth(1);
    await expect(second).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(second).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("End");
    await expect(tabs.getByRole("tab").last()).toBeFocused();
    await page.keyboard.press("Home");
    await expect(first).toBeFocused();
  });

  test("every link has an accessible name, and none is a bare generic phrase", async ({ page }) => {
    await page.goto("/");
    const generic = /^(learn more|read more|click here|more|here|view in shop)$/i;
    // Names are read in one pass: aria-label, then aria-labelledby, then text content (which, unlike
    // innerText, includes visually hidden text such as the skip link's).
    const found = await page.getByRole("link").evaluateAll((nodes) =>
      nodes
        .filter((node) => node.getClientRects().length > 0)
        .map((node) => {
          const labelledBy = node.getAttribute("aria-labelledby");
          const fromIds = labelledBy
            ? labelledBy
                .split(/\s+/)
                .map((id) => document.getElementById(id)?.textContent ?? "")
                .join(" ")
            : "";
          const name = node.getAttribute("aria-label") ?? (fromIds || (node.textContent ?? ""));
          return { name: name.replace(/\s+/g, " ").trim(), href: node.getAttribute("href") ?? "" };
        }),
    );
    expect(found.length).toBeGreaterThan(10);
    const problems: string[] = [];
    for (const { name, href } of found) {
      if (name === "") problems.push(`empty name: ${href}`);
      else if (generic.test(name)) problems.push(`generic name "${name}": ${href}`);
    }
    expect(problems).toEqual([]);
  });

  test("Which do you need? is a semantic table on desktop", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop layout");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/#paths");
    const table = page.locator("#paths table");
    await expect(table).toBeVisible();
    await expect(table.locator("caption")).toHaveCount(1);
    await expect(table.locator('thead th[scope="col"]')).toHaveCount(4);
    await expect(table.locator('tbody th[scope="row"]')).toHaveCount(3);
    // Every cell states Yes or No for assistive technology.
    const cells = await table.locator("tbody td").allInnerTexts();
    expect(cells.length).toBe(9);
    // No crosses, ratings or competitor names.
    await expect(table).not.toContainText(/✕|×|\$|rating/i);
  });

  test("Which do you need? becomes stacked cards on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#paths");
    await expect(page.locator("#paths table")).toBeHidden();
    const cards = page
      .getByRole("list", { name: "Which IoT Pioneers offering fits each need" })
      .locator(":scope > li");
    await expect(cards).toHaveCount(3);
    await expect(cards.first()).toBeVisible();
  });

  test("CTA: no network decoration sits over the text", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop layout");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/#contact");
    const point = page.locator("#contact [data-converge-point]");
    await expect(point).toHaveCount(1);
    const overlaps = await page.evaluate(() => {
      const section = document.querySelector("#contact");
      const target = section?.querySelector("[data-converge-point]");
      if (!section || !target) return ["missing"];
      const p = target.getBoundingClientRect();
      const out: string[] = [];
      section.querySelectorAll("h2, p, a, button").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        const intersects =
          p.left < r.right && p.right > r.left && p.top < r.bottom && p.bottom > r.top;
        if (intersects) out.push(`${el.tagName} ${(el.textContent ?? "").slice(0, 30)}`);
      });
      return out;
    });
    expect(overlaps).toEqual([]);
  });

  test("nothing above the pinned IoTDataHub story has a transform or perspective", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Desktop layout");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/#iotdatahub");
    await expect(
      page.getByRole("group", { name: "IoTDataHub demo dashboard with simulated data" }),
    ).toBeVisible({ timeout: 20_000 });
    // Let the section reveals settle.
    await page.waitForTimeout(2500);
    const offenders = await page.evaluate(() => {
      const out: string[] = [];
      let node = document.getElementById("iotdatahub-demo")?.parentElement ?? null;
      while (node) {
        const style = getComputedStyle(node);
        if (style.transform !== "none" || style.perspective !== "none")
          out.push(`${node.tagName} ${style.transform} ${style.perspective}`);
        node = node.parentElement;
      }
      return out;
    });
    // A transform or perspective here would become the containing block for the GSAP pin.
    expect(offenders).toEqual([]);
  });
});

test.describe("improvement run 2", () => {
  for (const width of [390, 1024, 1440]) {
    test(`header logo and links stay visible on every section at ${String(width)}px`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const header = page.locator("header").first();
      const logo = header.getByRole("link", { name: /back to top/ });
      const nav = header.getByRole("navigation", { name: "Main" });
      for (const id of [
        "top",
        "about",
        "partners",
        "why",
        "solutions",
        "videos",
        "process",
        "iotdatahub",
        "shop",
        "paths",
        "faq",
        "contact",
      ]) {
        await page.evaluate((target) => {
          document.getElementById(target)?.scrollIntoView({ block: "start" });
        }, id);
        await page.waitForTimeout(400);
        await expect(logo, id).toBeVisible();
        const opacity = await logo.evaluate((el) => {
          let o = 1;
          let n: Element | null = el;
          while (n) {
            o *= parseFloat(getComputedStyle(n).opacity);
            n = n.parentElement;
          }
          return o;
        });
        expect(opacity, `logo opacity at ${id}`).toBe(1);
        if (width >= 1024) {
          for (const link of await nav.getByRole("link").all())
            await expect(link, id).toBeVisible();
          await expect(header.getByRole("link", { name: "Start a Project" })).toBeVisible();
        } else {
          await expect(header.getByRole("button", { name: "Open menu" })).toBeVisible();
        }
      }
    });
  }

  test("no preview tooling is visible: no banner, no Unverified tags or outlines", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator(".verify-marker, .verify-tag, [data-unverified]")).toHaveCount(0);
    const text = await page.locator("body").innerText();
    expect(text.includes("Unverified")).toBe(false);
    await expect(page.getByRole("button", { name: /Preview build/ })).toHaveCount(0);
  });

  test("the value strip and the marquee are gone; the hero flows into About", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-marquee-row]")).toHaveCount(0);
    await expect(page.getByRole("list", { name: "Areas of expertise" })).toHaveCount(0);
    const next = await page.evaluate(() => document.getElementById("top")?.nextElementSibling?.id);
    expect(next).toBe("about");
  });

  test("the hero headline has no lighter box behind its words", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect
      .poll(
        () =>
          page
            .locator("#hero-title span")
            .evaluateAll(
              (nodes) => nodes.filter((n) => getComputedStyle(n).overflow === "hidden").length,
            ),
        { timeout: 15_000 },
      )
      .toBe(0);
  });

  test("the globe angle keeps increasing over 10 seconds while visible", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Desktop layout");
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const host = page.locator("[data-globe-state]").first();
    await expect(host).toHaveAttribute("data-globe-state", "running", { timeout: 20_000 });
    const angles: number[] = [];
    for (let i = 0; i < 6; i += 1) {
      angles.push(Number(await host.getAttribute("data-globe-angle")));
      await page.mouse.move(400 + i * 120, 300 + i * 40);
      await page.waitForTimeout(2000);
    }
    for (let i = 1; i < angles.length; i += 1) {
      expect(angles[i], `sample ${String(i)}`).toBeGreaterThan(angles[i - 1] ?? 0);
    }
  });

  test("the globe pause button holds the frame (WCAG 2.2.2)", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop layout");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const host = page.locator("[data-globe-state]").first();
    await expect(host).toHaveAttribute("data-globe-state", "running", { timeout: 20_000 });
    // The footer switch was removed by the owner (commit 2792d9d); the hero button is the pause control.
    await page.getByRole("button", { name: "Pause globe animation" }).click();
    await expect(host).toHaveAttribute("data-globe-state", "paused");
    const before = await host.getAttribute("data-globe-angle");
    await page.waitForTimeout(2500);
    expect(await host.getAttribute("data-globe-angle")).toBe(before);
    await page.getByRole("button", { name: "Resume globe animation" }).click();
    await expect(host).toHaveAttribute("data-globe-state", "running");
  });

  for (const viewport of [
    { width: 1366, height: 768 },
    { width: 1440, height: 900 },
  ]) {
    test(`the dashboard frame fits inside the viewport at ${String(viewport.width)}x${String(viewport.height)}`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "Desktop layout");
      await page.setViewportSize(viewport);
      await page.goto("/#iotdatahub");
      const frame = page.getByRole("group", {
        name: "IoTDataHub demo dashboard with simulated data",
      });
      await expect(frame).toBeVisible({ timeout: 20_000 });
      await frame.evaluate((el) => {
        el.scrollIntoView({ block: "center" });
      });
      await page.waitForTimeout(1500);
      const box = await frame.boundingBox();
      expect(box).not.toBeNull();
      if (!box) return;
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
      expect(box.width).toBeLessThanOrEqual(722);
      await expect(
        page.getByRole("button", { name: /Pause live data|Resume live data/ }).first(),
      ).toBeVisible();
      await expect(page.getByRole("button", { name: "Play live demo" })).toHaveCount(0);
    });
  }

  test("no two product cards share an image", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/#shop");
    const cards = page.locator("#shop li img");
    await expect(cards.first()).toBeAttached({ timeout: 20_000 });
    const sources = await cards.evaluateAll((imgs) =>
      imgs.map((img) => {
        const src = img.getAttribute("src") ?? "";
        const url = new URL(src, location.href);
        return url.searchParams.get("url") ?? url.pathname;
      }),
    );
    expect(sources.length).toBeGreaterThan(5);
    expect(new Set(sources).size).toBe(sources.length);
  });

  test("Solutions scroll story: the item in the middle of the viewport becomes active", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Desktop layout");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    for (const id of ["iot", "software", "cloud"]) {
      await page.evaluate((target) => {
        document
          .querySelector(`[data-solution-id="${target}"]`)
          ?.scrollIntoView({ block: "center" });
      }, id);
      await expect(page.locator(`[data-solution-id="${id}"]`)).toHaveAttribute(
        "data-active",
        "true",
      );
      await expect(
        page.locator(`[data-solutions-panel] [data-capability-panel="${id}"]`),
      ).toBeAttached();
    }
    // Keyboard: Enter on an item scrolls it to the middle and activates it.
    const last = page.getByRole("button", { name: /Technology Integration/ });
    await last.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator('[data-solution-id="integration"]')).toHaveAttribute(
      "data-active",
      "true",
      { timeout: 5000 },
    );
  });
});

test.describe("UI redesign", () => {
  test("dark is the default whatever the system, and the header toggle switches to light and remembers it", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      colorScheme: "light",
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    await page.goto("/");
    const background = (): Promise<string> =>
      page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    // No stored choice: dark, although the system prefers light, before and without the toggle.
    expect(await background()).toBe("rgb(10, 16, 32)");
    const toggle = page.getByRole("banner").getByRole("button", { name: "Dark theme" });
    await expect(toggle).toHaveAttribute("aria-pressed", "true", { timeout: 20_000 });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(await background()).toBe("rgb(255, 255, 255)");
    expect(await page.evaluate(() => localStorage.getItem("iotp-theme"))).toBe("light");
    // The stored choice is applied by the inline head script, before the page paints.
    await page.reload();
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("light");
    expect(await background()).toBe("rgb(255, 255, 255)");
    // Switching back to dark clears the stored choice: the default applies again.
    await expect(toggle).toHaveAttribute("aria-pressed", "false", { timeout: 20_000 });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(await background()).toBe("rgb(10, 16, 32)");
    expect(await page.evaluate(() => localStorage.getItem("iotp-theme"))).toBeNull();
    await context.close();
  });

  test("FAQ: the accordion works with the keyboard", async ({ page }) => {
    await page.goto("/#faq");
    const buttons = page.locator("#faq").getByRole("button");
    const first = buttons.first();
    await expect(first).toHaveAttribute("aria-expanded", "true");
    await first.focus();
    await page.keyboard.press("Enter");
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("ArrowDown");
    const second = buttons.nth(1);
    await expect(second).toBeFocused();
    await page.keyboard.press("Space");
    await expect(second).toHaveAttribute("aria-expanded", "true");
    const panelId = await second.getAttribute("aria-controls");
    await expect(page.locator(`#${panelId ?? "missing"}`)).toBeVisible();
    await page.keyboard.press("End");
    await expect(buttons.last()).toBeFocused();
    await page.keyboard.press("Home");
    await expect(first).toBeFocused();
  });

  test("the mobile CTA bar appears after the hero and steps aside for the contact section", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const bar = page.locator("[data-mobile-cta]");
    await expect(bar).toHaveAttribute("data-visible", "false");
    await page.evaluate(() => {
      document.getElementById("about")?.scrollIntoView({ block: "start" });
    });
    await expect(bar).toHaveAttribute("data-visible", "true", { timeout: 10_000 });
    await expect(bar.getByRole("link", { name: "Start a Project" })).toBeVisible();
    await page.evaluate(() => {
      document.getElementById("contact")?.scrollIntoView({ block: "start" });
    });
    await expect(bar).toHaveAttribute("data-visible", "false", { timeout: 10_000 });
  });

  test("reduced motion: content waiting for a scroll reveal is never hidden", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    const hidden = await page
      .locator("[data-reveal]")
      .evaluateAll((nodes) => nodes.filter((n) => getComputedStyle(n).opacity !== "1").length);
    expect(hidden).toBe(0);
    await context.close();
  });

  test("without JavaScript every reveal and every FAQ answer is visible", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    const hidden = await page
      .locator("[data-reveal]")
      .evaluateAll((nodes) => nodes.filter((n) => getComputedStyle(n).opacity !== "1").length);
    expect(hidden).toBe(0);
    await expect(page.locator("#faq [data-accordion-panel]").last()).toBeVisible();
    await context.close();
  });
});

test.describe("see IoT in action", () => {
  test("a video plays in a modal dialog only after play, and Esc closes it", async ({ page }) => {
    const youtubeRequests: string[] = [];
    page.on("request", (request) => {
      if (/youtube|ytimg|googlevideo/.test(request.url())) youtubeRequests.push(request.url());
    });
    // Keep the test hermetic: the player page is a stub.
    await page.route(/youtube-nocookie\.com/, (route) =>
      route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<!doctype html><title>Player</title>",
      }),
    );
    await page.goto("/#videos");
    await page.waitForTimeout(500);
    expect(youtubeRequests, "nothing loads from YouTube before play").toEqual([]);

    const [first] = videos;
    if (!first) throw new Error("No videos");
    const play = page.getByRole("button", { name: `${videosHeading.playLabel}: ${first.title}` });
    await play.click();
    const dialog = page.getByRole("dialog", { name: first.title });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("iframe")).toHaveAttribute(
      "src",
      `https://www.youtube-nocookie.com/embed/${first.youtubeId}?autoplay=1&rel=0`,
    );
    await expect(dialog.getByRole("button", { name: videosHeading.closeLabel })).toBeFocused();

    // The page behind the modal is inert: it cannot take focus.
    const behindTakesFocus = await page.evaluate(() => {
      const link = document.querySelector<HTMLElement>('main a[href="#contact"], main a[href]');
      link?.focus();
      return link !== null && document.activeElement === link;
    });
    expect(behindTakesFocus).toBe(false);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.locator("dialog iframe")).toHaveCount(0);
    await expect(play).toBeFocused();
  });
});
