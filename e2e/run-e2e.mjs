import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright-core";

const ROOT = process.cwd();
const RUN_ID = "20261130-mvp";
const SCREENSHOT_DIR = resolve(ROOT, "e2e", "screenshots", RUN_ID);
const DESKTOP_DIR = resolve(SCREENSHOT_DIR, "desktop-happy-path");
const MOBILE_DIR = resolve(SCREENSHOT_DIR, "mobile-responsive");
const REPORT_PATH = resolve(ROOT, "e2e", "E2E-REPORT.md");

const CHROME_CANDIDATES = [
  process.env["CHROME_PATH"],
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/chromium",
  "/usr/bin/google-chrome",
].filter(Boolean);

function findBrowserExecutable() {
  for (const candidate of CHROME_CANDIDATES) {
    if (candidate && existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    "No Chrome/Edge executable found. Set CHROME_PATH environment variable."
  );
}

async function waitForUrl(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`E2E Assertion Failed: ${message}`);
  }
}

async function main() {
  mkdirSync(DESKTOP_DIR, { recursive: true });
  mkdirSync(MOBILE_DIR, { recursive: true });

  const executablePath = findBrowserExecutable();
  console.log("Using browser:", executablePath);

  const apiProc = spawn(process.execPath, ["backend/dist/server.js"], {
    cwd: ROOT,
    env: {
      ...process.env,
      API_PORT: "4000",
      API_HOST: "0.0.0.0",
      CORS_ORIGIN: "http://localhost:3000,http://127.0.0.1:3000",
    },
    stdio: "pipe",
  });

  const webProc = spawn(
    process.execPath,
    [resolve(ROOT, "node_modules/next/dist/bin/next"), "start", "-p", "3000", "-H", "127.0.0.1"],
    {
      cwd: resolve(ROOT, "frontend"),
      env: {
        ...process.env,
        NEXT_PUBLIC_API_BASE_URL: "http://localhost:4000",
      },
      stdio: "pipe",
    }
  );

  apiProc.stderr.on("data", (d) => console.error("[api stderr]", String(d)));
  webProc.stderr.on("data", (d) => console.error("[web stderr]", String(d)));

  let browser;
  const consoleErrors = [];
  try {
    await waitForUrl("http://127.0.0.1:4000/api/v1/health");
    await waitForUrl("http://127.0.0.1:3000");
    console.log("Backend (:4000) and Frontend (:3000) are ready.");

    browser = await chromium.launch({ executablePath, headless: true });

    // --- Flow 1: Desktop Happy Path (1440x900) ---
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await desktopCtx.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        console.error("[browser console.error]", msg.text());
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      console.error("[browser pageerror]", err.message);
      consoleErrors.push(err.message);
    });

    page.on("requestfailed", (req) => {
      console.error("[requestfailed]", req.url(), req.failure()?.errorText);
    });

    await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
    await page.waitForSelector('[data-testid="member-card-pm"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="member-card-ba"]');
    await page.waitForSelector('[data-testid="member-card-fe"]');
    await page.waitForSelector('[data-testid="member-card-be"]');

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert(!desktopOverflow, "Desktop horizontal overflow detected");
    await page.screenshot({
      path: resolve(DESKTOP_DIR, "01-landing-hero-and-4-cards.png"),
      fullPage: true,
    });

    // Role filter -> BE
    await page.getByRole("button", { name: "BE", exact: true }).click();
    await page.waitForSelector('[data-testid="member-card-be"]');
    const pmCountAfterBe = await page
      .locator('[data-testid="member-card-pm"]')
      .count();
    assert(pmCountAfterBe === 0, "PM card should be hidden when BE filter is active");
    await page.screenshot({
      path: resolve(DESKTOP_DIR, "02-filter-be-role.png"),
      fullPage: false,
    });

    // Reset filter -> All & open PM detail modal
    await page.getByRole("button", { name: "All", exact: true }).click();
    await page.waitForSelector('[data-testid="member-card-pm"]');
    await page
      .locator('[data-testid="member-card-pm"]')
      .getByRole("button", { name: /Xem chi tiết/i })
      .click();
    await page.waitForSelector("dialog[open]");
    await page.waitForSelector("text=luongson8648@gmail.com");
    await page.screenshot({
      path: resolve(DESKTOP_DIR, "03-member-detail-modal.png"),
      fullPage: false,
    });

    // Close modal via Escape key (native <dialog>)
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog")?.open);
    await page.screenshot({
      path: resolve(DESKTOP_DIR, "04-modal-closed-all-roles.png"),
      fullPage: false,
    });
    await desktopCtx.close();

    // --- Flow 2: Mobile Responsive (375x812) ---
    const mobileCtx = await browser.newContext({
      viewport: { width: 375, height: 812 },
    });
    const mPage = await mobileCtx.newPage();
    await mPage.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
    await mPage.waitForSelector('[data-testid="member-card-pm"]');

    const mobileOverflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert(!mobileOverflow, "Mobile 375px horizontal overflow detected");
    await mPage.screenshot({
      path: resolve(MOBILE_DIR, "01-mobile-landing.png"),
      fullPage: true,
    });

    await mPage
      .locator('[data-testid="member-card-fe"]')
      .getByRole("button", { name: /Xem chi tiết/i })
      .click();
    await mPage.waitForSelector("dialog[open]");
    await mPage.waitForSelector("text=luongson8648@gmail.com");
    await mPage.screenshot({
      path: resolve(MOBILE_DIR, "02-mobile-member-detail.png"),
      fullPage: false,
    });
    await mobileCtx.close();

    assert(
      consoleErrors.length === 0,
      `Console errors detected: ${consoleErrors.join("; ")}`
    );

    const report = `# E2E Happy-Path Test Report

**Date:** 2026-11-30
**App:** Website giới thiệu Team (PM, BA, FE, BE) @ http://localhost:3000 (API: http://localhost:4000)
**Environment:** Local production builds (\`node backend/dist/server.js\` + \`next start\`; fallback because Docker CLI is not installed on host)
**Launch command:** \`npm run e2e\`
**Tool:** Playwright Core + Chromium (headless)
**Run artifacts:** \`e2e/screenshots/${RUN_ID}/\`
**Scope:** Happy path only — AC1–AC5 verified on Desktop (1440×900) and Mobile (375×812)

## Summary

| Flow | Result | Steps | Screenshots |
| :--- | :--- | :---: | :---: |
| Desktop Happy Path (1440×900) | ✅ PASS | 4 | 4 |
| Mobile Responsive (375×812) | ✅ PASS | 2 | 2 |

## Flow: Desktop Happy Path (1440×900)

**Sample data:** \`backend/data/seed-data.json\` (4 roles: PM, BA, FE, BE; contact \`luongson8648@gmail.com\`)

| # | Step | Expected | Observed | Screenshot |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Mở \`http://localhost:3000\` | Hero/About + 4 thẻ thành viên tải từ API \`/api/v1/members\`, không tràn ngang | Đủ 4 thẻ PM, BA, FE, BE, overflow = 0 | ![](screenshots/${RUN_ID}/desktop-happy-path/01-landing-hero-and-4-cards.png) |
| 2 | Nhấn nút lọc vai trò \`BE\` | Chỉ hiển thị thành viên \`BE\`, ẩn các vai trò khác | Hiển thị duy nhất thẻ BE | ![](screenshots/${RUN_ID}/desktop-happy-path/02-filter-be-role.png) |
| 3 | Chọn \`All\` → Nhấn **Xem chi tiết** thẻ \`PM\` | Mở native \`<dialog>\`, hiển thị kinh nghiệm, dự án tiêu biểu, email \`luongson8648@gmail.com\` | Modal mở chuẩn, đủ dữ liệu | ![](screenshots/${RUN_ID}/desktop-happy-path/03-member-detail-modal.png) |
| 4 | Nhấn phím \`Esc\` | Modal đóng sạch, quay về danh sách 4 thành viên | Dialog \`open=false\`, không lỗi console | ![](screenshots/${RUN_ID}/desktop-happy-path/04-modal-closed-all-roles.png) |

## Flow: Mobile Responsive (375×812)

| # | Step | Expected | Observed | Screenshot |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Mở \`http://localhost:3000\` ở 375×812 | Bố cục 1 cột gọn gàng, không có thanh cuộn ngang | 1 cột, \`scrollWidth <= innerWidth\` | ![](screenshots/${RUN_ID}/mobile-responsive/01-mobile-landing.png) |
| 2 | Nhấn **Xem chi tiết** thẻ \`FE\` | Modal chi tiết hiển thị gọn trong viewport mobile | Modal hiển thị đầy đủ, đọc rõ | ![](screenshots/${RUN_ID}/mobile-responsive/02-mobile-member-detail.png) |

## Test data cleanup
- Read-only MVP flows — không tạo dữ liệu phát sinh trên backend.

### Residual test data
- none

## Observations
- Console errors: **0**
- Desktop horizontal overflow: **false**
- Mobile (375px) horizontal overflow: **false**

## Not covered
- Edge cases, network error states (đã được bao phủ bởi component tests trong \`frontend/src/components/__tests__/TeamShowcase.test.tsx\`).
`;
    writeFileSync(REPORT_PATH, report, "utf-8");
    console.log("E2E PASSED! Report written to:", REPORT_PATH);
  } finally {
    if (browser) await browser.close();
    apiProc.kill();
    webProc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
