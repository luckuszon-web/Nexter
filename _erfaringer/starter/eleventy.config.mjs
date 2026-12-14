import { HtmlBasePlugin } from "@11ty/eleventy";
import { execSync } from "node:child_process";

export default function (cfg) {
  // Gør alle /-links rigtige, også når previewet ligger under /RepoNavn/ på github.io.
  cfg.addPlugin(HtmlBasePlugin);

  cfg.addPassthroughCopy({ "src/assets": "assets" });
  cfg.addPassthroughCopy({ "src/favicon.svg": "favicon.svg", "src/.nojekyll": ".nojekyll" });
  cfg.addPassthroughCopy("src/CNAME"); // findes kun, når domænet er klar (se README)

  cfg.addFilter("absoluteUrl", (path, base) => new URL(path, base).href);
  cfg.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  cfg.addFilter("json", (v) => JSON.stringify(v));
  // Sidste ændring fra git, så sitemap.xml får ægte lastmod-datoer.
  cfg.addFilter("gitDate", (file) => {
    try { return execSync(`git log -1 --format=%cs -- "${file}"`).toString().trim() || new Date().toISOString().slice(0, 10); }
    catch { return new Date().toISOString().slice(0, 10); }
  });

  return { dir: { input: "src", output: "_site" }, templateFormats: ["njk", "md", "html"], markdownTemplateEngine: "njk" };
}
