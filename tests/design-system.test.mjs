import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  CLOUDWISE_COLORS,
  COLOR_PALETTE_SWATCHES,
} from "../src/lib/design-tokens.js";
import {
  PUBLIC_NAV_LINKS,
  WORKSPACE_NAV_GROUPS,
} from "../src/lib/navigation.js";
import { cn, formatCompactInr, formatIndianNumber } from "../src/lib/utils.js";

const APP_ROOT = path.resolve(process.cwd(), "src/app");

function resolveRoutePage(href) {
  if (href === "/") {
    return path.join(APP_ROOT, "page.js");
  }
  const clean = href.replace(/^\//, "");
  const directPath = path.join(APP_ROOT, clean, "page.js");
  const workspacePath = path.join(APP_ROOT, "(workspace)", clean, "page.js");
  return fs.existsSync(directPath) ? directPath : workspacePath;
}

test("CloudWise brand palette tokens match expected hex values", () => {
  assert.equal(CLOUDWISE_COLORS.brand.deepNavy, "#0B1020");
  assert.equal(CLOUDWISE_COLORS.brand.secondaryNavy, "#111A2E");
  assert.equal(CLOUDWISE_COLORS.brand.electricBlue, "#4F8CFF");
  assert.equal(CLOUDWISE_COLORS.brand.cyan, "#22D3EE");
  assert.equal(CLOUDWISE_COLORS.surface.canvas, "#F6F8FC");
  assert.equal(CLOUDWISE_COLORS.surface.card, "#FFFFFF");
  assert.equal(CLOUDWISE_COLORS.text.primary, "#111827");
  assert.equal(CLOUDWISE_COLORS.text.secondary, "#64748B");

  for (const swatch of COLOR_PALETTE_SWATCHES) {
    assert.match(swatch.hex, /^#[0-9A-F]{6}$/i);
    assert.ok(swatch.name && swatch.token && swatch.usage);
  }
});

test("every navigation link maps to an existing App Router page", () => {
  const workspaceLinks = WORKSPACE_NAV_GROUPS.flatMap((group) =>
    group.items.map((item) => item.href)
  );
  const allHrefs = new Set([
    ...workspaceLinks,
    ...PUBLIC_NAV_LINKS.map((item) => item.href),
  ]);

  for (const href of allHrefs) {
    const targetFile = resolveRoutePage(href);
    assert.equal(
      fs.existsSync(targetFile),
      true,
      `Expected route page for ${href} at ${targetFile}`
    );
  }
});

test("cn utility merges conflicting Tailwind utilities cleanly", () => {
  assert.equal(cn("px-4 py-2", "px-6"), "py-2 px-6");
  assert.equal(cn("text-sm", false && "font-bold", "text-base"), "text-base");
  assert.equal(formatIndianNumber(120000), "1,20,000");
  assert.equal(formatCompactInr(240000), "₹2.4L");
});
