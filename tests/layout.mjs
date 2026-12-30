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
    [720, 900],
    [768, 1024],
    [881, 720],
    [1024, 768],
    [1440, 900],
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
            const badImg = Array.from(document.images).some(
              (n) => !n.naturalWidth,
            );
            return overflow.length ||
              screen.scrollWidth > screen.clientWidth ||
              badImg
              ? { overflow, badImg, scroll: screen.scrollWidth }
              : null;
          });
          if (issue) errors.push({ route, width, issue });
          if (route === "" || route === "home")
            console.log(
              route || "landing",
              width,
              height,
              await tab.evaluate(() => document.documentElement.scrollHeight),
            );
          checked++;
        }
      }
    }),
  );
  console.log(checked + " screen/viewport checks");
  assert.deepEqual(errors, []);
  const flow = await ctx.newPage();
  await flow.setViewportSize({ width: 360, height: 740 });
  await flow.goto(base + "/login/");
  await flow.getByLabel("Username or email").fill("demo");
  await flow.locator("input[type=password]").fill("example-demo");
  await flow.getByRole("button", { name: "Log in", exact: true }).click();
  await flow.waitForURL(base + "/home/");
  await flow.getByText("Read top story").click();
  await flow.waitForURL(/article/);
  await flow.getByRole("button", { name: "Remove bookmark" }).click();
  await flow.goto(base + "/saved/");
  assert.equal(
    await flow
      .getByText("A new satellite maps heat across Indian cities")
      .count(),
    0,
  );
  await flow.goto(base + "/explore/");
  await flow.getByRole("searchbox").fill("Vijayawada");
  await flow
    .getByText("Vijayawada adds electric buses on three routes")
    .waitFor();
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
          document.documentElement.scrollWidth ===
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
