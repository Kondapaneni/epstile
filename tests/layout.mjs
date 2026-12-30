import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import assert from "node:assert/strict";
import pages from "../src/pages.json" with { type: "json" };

const root = resolve("dist");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  let file = resolve(
    root,
    "." + pathname + (pathname.endsWith("/") ? "index.html" : ""),
  );
  if (!file.startsWith(root + sep)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const buf = await readFile(file);
    res.writeHead(200, { "Content-Type": mime[extname(file)] || "text/plain" });
    res.end(buf);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const errors = [];
try {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const sizes = [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
    [640, 360],
    [760, 420],
    [720, 900],
    [768, 1024],
    [881, 720],
    [1024, 768],
    [1024, 1366],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
  ];
  const routes = Object.keys(pages);
  let checked = 0;
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      const tab = await ctx.newPage();
      tab.on("pageerror", (e) => errors.push(String(e)));
      while (routes.length) {
        const route = routes.pop();
        const path = route ? "/" + route + "/" : "/";
        const response = await tab.goto(base + path);
        assert.equal(response.status(), 200);
        await tab.waitForSelector("h1", { timeout: 5000 });
        await tab.evaluate(() => document.fonts.ready);
        for (const [width, height] of sizes) {
          await tab.setViewportSize({ width, height });
          const issue = await tab.evaluate(() => {
            const screen = document.documentElement;
            const overflow = [...document.querySelectorAll("body *")]
              .filter((n) => {
                const r = n.getBoundingClientRect();
                return (
                  r.width > 0 &&
                  (r.left < -1 || r.right > screen.clientWidth + 1)
                );
              })
              .map((n) => n.outerHTML.slice(0, 64));
            const bar = document.querySelector(".bar");
            const main = document.querySelector("main.wrap, section.narrow");
            const pad = (node) =>
              node.getBoundingClientRect().left +
              parseFloat(getComputedStyle(node).paddingLeft);
            const view = document.querySelector(".page-view");
            const portrait = matchMedia("(orientation: portrait)").matches;
            const expected =
              innerWidth >= 520 && innerWidth <= 760 && !portrait
                ? 18
                : innerWidth <= 760 || (portrait && innerWidth <= 1024)
                  ? Math.min(32, Math.max(16, innerWidth * 0.06))
                  : Math.min(48, innerWidth * 0.04);
            const alignment =
              !main ||
              Math.abs(pad(main) - pad(bar)) > 1 ||
              Math.abs(pad(main) - expected) > 0.1 ||
              Math.abs(
                parseFloat(getComputedStyle(main).paddingRight) - expected,
              ) > 0.1;
            if (alignment)
              return { header: pad(bar), content: main ? pad(main) : null };
            const badImg = Array.from(document.images).some(
              (n) => !n.naturalWidth,
            );
            return overflow.length ||
              screen.scrollWidth > screen.clientWidth ||
              screen.scrollHeight > innerHeight + 1 ||
              view.scrollWidth > view.clientWidth ||
              badImg
              ? {
                  overflow,
                  badImg,
                  scroll: [
                    screen.scrollWidth,
                    screen.scrollHeight,
                    view.scrollWidth,
                    view.clientWidth,
                  ],
                }
              : null;
          });
          if (issue) errors.push({ route, width, issue });
          if (route === "" || route === "home")
            console.log(
              route || "landing",
              width,
              height,
              await tab
                .locator(".page-view")
                .evaluate((el) => [el.scrollHeight, el.clientHeight]),
            );
          checked++;
        }
      }
    }),
  );
  console.log(checked + " screen/viewport checks");
  assert.deepEqual(errors, []);
  const moving = await browser.newPage({
    reducedMotion: "no-preference",
    viewport: { width: 1280, height: 720 },
  });
  const requests = [];
  moving.on("request", (req) => {
    if (req.resourceType() === "document") requests.push(req.url());
  });
  await moving.goto(base + "/latest/");
  await moving.getByRole("button", { name: "Show more" }).click();
  const pane = moving.locator(".page-view");
  const before = await pane.evaluate((el) => {
    el.scrollTop = 160;
    return el.scrollTop;
  });
  assert.ok(before > 0);
  const exploreLink = moving.getByRole("link", {
    name: "Explore",
    exact: true,
  });
  assert.ok((await exploreLink.boundingBox()).y >= 0);
  await exploreLink.click();
  await moving.waitForURL(base + "/explore/");
  assert.equal(await pane.evaluate((el) => el.scrollTop), 0);
  assert.equal(await exploreLink.getAttribute("aria-current"), "page");
  await moving.evaluate(async () => {
    await Promise.all(
      document.getAnimations().map((a) => a.finished.catch(() => {})),
    );
  });
  await moving.goBack();
  await moving.waitForURL(base + "/latest/");
  assert.equal(await pane.evaluate((el) => el.scrollTop), before);
  await moving.setViewportSize({ width: 390, height: 740 });
  const tabs = moving.getByRole("navigation", { name: "Main navigation" });
  const mobileBar = await tabs.boundingBox();
  await pane.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  assert.deepEqual(await tabs.boundingBox(), mobileBar);
  assert.ok(mobileBar.y + mobileBar.height <= 740);
  await tabs.getByRole("link", { name: "Home" }).click();
  await moving.waitForURL(base + "/home/");
  assert.equal(await pane.evaluate((el) => el.scrollTop), 0);
  assert.equal(requests.length, 1);
  await moving.close();
  console.log("Navigation and scroll restoration passed with motion enabled");
  const flow = await ctx.newPage();
  await flow.setViewportSize({ width: 360, height: 740 });
  const documents = [];
  flow.on("request", (req) => {
    if (req.resourceType() === "document") documents.push(req.url());
  });
  await flow.goto(base + "/login/");
  await flow.getByLabel("Username or email").fill("demo");
  await flow.locator("input[type=password]").fill("example-demo");
  await flow.getByRole("button", { name: "Log in", exact: true }).click();
  await flow.waitForURL(base + "/home/");
  await flow.getByText("Read top story").click();
  await flow.waitForURL(/article/);
  await flow.getByRole("button", { name: "Remove bookmark" }).click();
  await flow.getByRole("link", { name: "Saved", exact: true }).click();
  await flow.waitForURL(base + "/saved/");
  assert.equal(
    documents.length,
    1,
    "Login, reading and saving should share a document",
  );
  assert.equal(
    await flow
      .getByText("A new satellite maps heat across Indian cities")
      .count(),
    0,
  );
  await flow.getByRole("link", { name: "Explore", exact: true }).click();
  await flow.getByRole("searchbox").fill("Vijayawada");
  await flow
    .getByText("Vijayawada adds electric buses on three routes")
    .waitFor();
  await flow
    .getByText("Vijayawada adds electric buses on three routes")
    .click();
  await flow.waitForURL(base + "/article/?id=1");
  await flow.goBack();
  await flow.waitForURL(base + "/explore/");
  assert.equal(await flow.getByRole("searchbox").inputValue(), "Vijayawada");
  await flow.goForward();
  await flow.waitForURL(base + "/article/?id=1");
  await flow.locator("aside .item").first().click();
  await flow.waitForURL(
    (url) => url.pathname === "/article/" && url.search !== "?id=1",
  );
  await flow.setViewportSize({ width: 1280, height: 720 });
  await flow.getByRole("link", { name: "Latest", exact: true }).click();
  await flow.waitForURL(base + "/latest/");
  assert.equal(await flow.title(), "Latest news · EPSTILE");
  await flow.getByRole("button", { name: "Science", exact: true }).click();
  await flow
    .getByText("A new satellite maps heat across Indian cities")
    .click();
  await flow.goBack();
  assert.equal(
    await flow
      .getByRole("button", { name: "Science", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(
    documents.length,
    1,
    "Browser history and section links must stay in the document",
  );
  console.log("Single-document navigation and filter restoration passed");
  await flow.setViewportSize({ width: 360, height: 740 });
  await flow.goto(base + "/register/");
  await flow.getByLabel("Username").fill("Demo");
  await flow.getByLabel("Email address").fill("reader@example.com");
  await flow.locator("input[type=password]").fill("example-demo");
  await flow.getByRole("button", { name: "Create account" }).click();
  await flow.waitForURL(base + "/verify/");
  await flow.getByLabel("Verification code").fill("123456");
  await flow.getByRole("button", { name: "Verify and continue" }).click();
  for (const path of ["topics", "interests", "location", "preferences"]) {
    await flow.waitForURL(base + "/" + path + "/");
    await flow
      .getByRole("button", {
        name: path === "preferences" ? "Finish setup" : "Continue",
        exact: true,
      })
      .click();
  }
  await flow.waitForURL(base + "/home/");
  assert.equal(
    documents.length,
    2,
    "Onboarding should not request a new document",
  );
  await flow.goto(base + "/profile/");
  await flow.getByRole("button", { name: "Edit profile" }).click();
  await flow.getByLabel("Display name").fill("Ananya".repeat(6));
  await flow
    .getByLabel("Email", { exact: true })
    .fill("reader".repeat(9) + "@example.com");
  await flow.getByRole("button", { name: "Save profile" }).click();
  for (const route of [
    "profile",
    "home",
    "delivery",
    "preview",
    "verify",
    "deliveries",
  ]) {
    await flow.goto(base + "/" + route + "/");
    await flow.waitForSelector("h1");
    assert.ok(
      await flow.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
      route,
    );
  }
  console.log("Demo flows and long profile values passed");
} finally {
  await browser.close();
  server.close();
}
