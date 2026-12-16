import fs from "node:fs";
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Resolve game assets from this directory, even when launched from elsewhere.
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const output = fileURLToPath(new URL("../docs/index.html", import.meta.url));
fs.mkdirSync(new URL("../docs/", import.meta.url), { recursive: true });
const read = (f) => fs.readFileSync(f, "utf8");
if (process.argv.includes("--font")) {
  const chars =
    ["index.html", "main.js", "race.js", "path.js", "style.css"]
      .map(read)
      .join("") +
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  fs.writeFileSync("chars.txt", [...new Set(chars)].join(""));
  execFileSync("pyftsubset", [
    process.env.GAME_FONT ||
      "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "--font-number=2",
    "--text-file=chars.txt",
    "--output-file=title.otf",
  ]);
  fs.unlinkSync("chars.txt");
}
const css = read("style.css").replace(
  "FONT_DATA",
  fs.readFileSync("title.otf").toString("base64"),
);
const js = (
  await build({
    absWorkingDir: process.cwd(),
    entryPoints: ["main.js"],
    bundle: true,
    minify: true,
    write: false,
  })
).outputFiles[0].text;
const html = read("index.html")
  .replace("/*CSS*/", () => css)
  .replace("/*JS*/", () => js.replaceAll("</script", "<\\/script"));

fs.writeFileSync(
  output,
  html +
    "\n<!--" +
    (read("FONT-LICENSE") + read("../node_modules/three/LICENSE")).replaceAll(
      "--",
      "- -",
    ) +
    "-->",
);
