import { build, context } from "esbuild";
import { mkdir, rm, cp, writeFile, readFile } from "node:fs/promises";
import pages from "./src/pages.json" with { type: "json" };
const serve = process.argv.includes("--serve");
await rm("dist", { recursive: true, force: true });
await cp("public", "dist", { recursive: true });
for (let name of ["dm-sans", "newsreader"])
  await cp(
    "node_modules/@fontsource-variable/" + name + "/LICENSE",
    "dist/" + name + "-LICENSE.txt",
  );
const opts = {
  entryPoints: ["src/app.jsx"],
  bundle: true,
  jsx: "automatic",
  minify: !serve,
  outdir: "dist",
  loader: { ".woff2": "file" },
  assetNames: "fonts/[name]-[hash]",
  define: {
    "process.env.NODE_ENV": JSON.stringify(
      serve ? "development" : "production",
    ),
  },
};
const template = await readFile("index.html", "utf8");
for (const [route, label] of Object.entries(pages)) {
  const path = "dist/" + route;
  await mkdir(path, { recursive: true });
  const html = template.replace("TITLE", label.replaceAll("&", "&amp;"));
  await writeFile(path + "/index.html", html);
  if (route === "404") await writeFile("dist/404.html", html);
}
if (serve) {
  const c = await context(opts);
  await c.watch();
  await c.serve({ servedir: "dist", host: "127.0.0.1", port: 4173 });
  console.log("http://127.0.0.1:4173");
} else await build(opts);
