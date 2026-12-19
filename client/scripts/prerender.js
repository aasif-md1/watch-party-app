import { createServer } from "vite";
import { readFile, writeFile } from "node:fs/promises";
import { origin, publicPages } from "../src/search.js";

const html = await readFile("dist/index.html", "utf8");
const server = await createServer({
  configFile: false, appType: "custom", mode: "production",
  server: { middlewareMode: true, watch: null, hmr: false },
  optimizeDeps: { noDiscovery: true },
  esbuild: { jsx: "automatic" },
});

try {
  const { render } = await server.ssrLoadModule("/scripts/render.jsx");
  for (const path of [...Object.keys(publicPages), "/room"]) {
    const { head, body } = await render(path);
    const preload = path === "/" ? '<link rel="preload" as="image" href="/images/hero_perfect_canvas.webp" type="image/webp" fetchpriority="high" />' : "";
    const output = html.replace("<!--page-head-->", () => head + preload)
      .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>');
    if (path === "/room") {
      if (!head.includes("noindex") || head.includes('rel="canonical"') || body) {
        throw new Error("Private room HTML must be an empty, non-indexable shell");
      }
    } else {
      for (const marker of ["<title", "<h1", 'name="description"', 'rel="canonical"', 'application/ld+json']) {
        if (output.split(marker).length !== 2) throw new Error("Expected exactly one " + marker + " at " + path);
      }
      if (!head.includes('href="' + origin + path + '"')) throw new Error("Wrong canonical at " + path);
    }
    await writeFile("dist" + (path === "/" ? "/index" : path) + ".html", output);
    console.log("Rendered", path);
  }
  // Keep the submitted URL stable and allow crawlers to fetch the page list directly.
  const pageMap = "/pages-sitemap.xml";
  const xml = (root, tag, paths) => [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...paths.map(path => `  <${tag}><loc>${origin}${path}</loc></${tag}>`),
    `</${root}>\n`,
  ].join("\n");
  const paths = Object.keys(publicPages);
  if (!paths.includes("/") || paths.some(path => !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(path) || /^\/(room|stream|screen)(\/|$)/.test(path))) {
    throw new Error("Sitemap must contain the homepage and only public, clean paths");
  }
  await writeFile("dist" + pageMap, xml("urlset", "url", paths));
  await writeFile("dist/sitemap.xml", xml("sitemapindex", "sitemap", [pageMap]));
} finally {
  await server.close();
}
