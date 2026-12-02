import { expect, type Page, test } from "@playwright/test";

// These flows avoid the Iconify search API (rate limited); sets come from the local bundle or jsDelivr.
const icons = (page: Page, root = page.locator("[iconpick-root]").first()) =>
  root.locator("[iconpick-list] > [iconpick-row] [iconpick-icon]");

test("the demo loads Lucide from the installed package, previews and picks", async ({ page }) => {
  const cdn: string[] = [];
  page.on(
    "request",
    (request) => request.url().includes("cdn.jsdelivr.net/npm/@iconify-json/lucide") && cdn.push(request.url()),
  );
  await page.goto("/");

  const demo = page.locator("[iconpick-root]").first();
  const active = demo.locator("[data-slot=icon-picker-footer]");
  await expect(icons(page).first()).toBeVisible();
  expect(cdn).toEqual([]);
  await expect(page.getByText("Bundled from @iconify-json/lucide")).toBeVisible();

  const icon = icons(page).nth(13);
  await icon.hover();
  await expect(active).toHaveText((await icon.getAttribute("aria-label")) ?? "");

  await demo.getByRole("searchbox").fill("rocket");
  await expect(active).toHaveText("rocket");
  await expect(demo).toHaveAttribute("data-focused", "");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("picked-icon")).toHaveText("lucide:rocket");
});

test("the table of contents follows the page and jumps to a section", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Iconpick" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  await toggle.click();
  const toc = page.getByRole("navigation", { name: "Table of contents" });
  await toc.getByRole("link", { name: "CSS variables" }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: "CSS variables" })).toBeVisible();

  await page.getByRole("button", { name: "CSS variables" }).click();
  await expect(toc.getByRole("link", { name: "CSS variables" })).toHaveAttribute("aria-current", "location");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Iconpick" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Iconpick" })).toHaveAttribute("aria-expanded", "false");
});

test("command blocks share the package manager, and the agent tab has a setup prompt", async ({ page }) => {
  await page.goto("/#installation");
  const install = page.locator("figure", { has: page.getByRole("tab", { name: "agent" }) });
  await install.getByRole("tab", { name: "bun" }).click();
  await expect(install.getByText("bun add iconpick")).toBeVisible();
  const shadcn = page.locator("figure", { hasText: "shadcn@latest add" }).first();
  await expect(shadcn.getByText(/^bunx --bun shadcn@latest add /)).toBeVisible();

  await install.getByRole("tab", { name: "agent" }).click();
  await expect(install.getByText(/^Set up iconpick/)).toContainText("bun add iconpick");
  await page.reload();
  await expect(page.locator("figure").getByText("bun add iconpick", { exact: true })).toBeVisible();
});

test("shadcn/ui: the registry component works in a shadcn Popover", async ({ page }) => {
  await page.goto("/#shadcn-ui");
  const trigger = page.locator("[data-example=shadcn]").getByRole("button");
  await trigger.click();
  const popup = page.locator("[data-slot=popover-content] [data-slot=icon-picker]");
  await expect(icons(page, popup).first()).toBeVisible();
  // The list is as wide as a full row, so the last column stays inside the picker.
  const root = await popup.boundingBox();
  const last = await icons(page, popup).nth(9).boundingBox();
  expect(last && root && last.x + last.width).toBeLessThanOrEqual((root?.x ?? 0) + (root?.width ?? 0));
  await popup.getByRole("searchbox").fill("rocket");
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveText("rocket");
});

test("Base UI: the picker works inside its Popover, with its Input as the search field", async ({ page }) => {
  await page.goto("/#components");
  const trigger = page.locator("[data-example=base-ui]").getByRole("button");
  await trigger.click();
  const popup = page.locator("[data-side] [iconpick-root]");
  await expect(icons(page, popup).first()).toBeVisible();
  await expect(popup.getByRole("searchbox")).toBeFocused();
  await page.keyboard.type("heart");
  await page.keyboard.press("Enter");
  await expect(popup).toHaveCount(0);
  await expect(trigger).toHaveText("heart");
});

test("UI SDK: picking an icon closes its popover", async ({ page }) => {
  await page.goto("/#components");
  const trigger = page.locator("[data-example=web-components]").getByRole("button");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const content = page.locator("ui-popover-content [iconpick-root]");
  await expect(icons(page, content).first()).toBeVisible();
  await content.getByRole("searchbox").fill("star");
  await icons(page, content).first().click();
  await expect(trigger).toHaveText("star");
  await expect(page.locator("ui-popover")).not.toHaveAttribute("data-open");
});

test("custom components: ⌘K opens the tiles as a command palette, and taller tiles are measured", async ({ page }) => {
  await page.goto("/#components");
  await expect(page.locator("[data-example=icon-command]").getByRole("button")).toBeVisible();
  await page.keyboard.press("ControlOrMeta+k");
  const palette = page.locator("[data-slot=dialog-content] [iconpick-root]");
  await expect(icons(page, palette).first()).toBeVisible();
  await expect(palette.getByRole("searchbox")).toBeFocused();
  const rowHeight = await palette.evaluate((el) =>
    Number.parseFloat(getComputedStyle(el).getPropertyValue("--iconpick-row-height")),
  );
  expect(rowHeight).toBe(44); // size-10 tiles plus their m-0.5 margins
  await page.keyboard.type("rocket");
  await page.keyboard.press("Enter");
  await expect(palette).toHaveCount(0);
  await expect(page.locator("[data-example=icon-command]").getByRole("button")).toContainText("rocket");
});
