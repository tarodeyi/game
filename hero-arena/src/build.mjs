import fs from "node:fs";
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Resolve game assets from this directory, even when launched from elsewhere.
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const output = fileURLToPath(new URL("../docs/index.html", import.meta.url));
fs.mkdirSync(new URL("../docs/", import.meta.url), { recursive: true });
const read = (f) => fs.readFileSync(f, "utf8");
const names = [
  "index.html",
  "app.js",
  "game.js",
  "style.css",
  "world.js",
  "audio.js",
];
if (process.argv.includes("--font")) {
  fs.writeFileSync(
    "chars.txt",
    [
      ...new Set(
        names.map(read).join("") +
          "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
      ),
    ].join(""),
  );
  execFileSync("pyftsubset", [
    process.env.GAME_FONT ||
      "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "--font-number=2",
    "--text-file=chars.txt",
    "--output-file=arena.otf",
  ]);
  fs.unlinkSync("chars.txt");
}
const urls = read("assets/sprites-data.js")
  .split("const HERO_HEADS=")[1]
  .match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g);
if (urls.length !== 8) throw new Error("Missing supplied portraits");
for (const name of ["panther", "hawk"])
  urls.push(
    "data:image/png;base64," +
      fs.readFileSync("assets/" + name + ".png").toString("base64"),
  );
const css = read("style.css").replace(
  "base64,FONT",
  "base64," + fs.readFileSync("arena.otf").toString("base64"),
);
const js = (
  await build({
    absWorkingDir: process.cwd(),
    entryPoints: ["app.js"],
    bundle: true,
    write: false,
    minify: true,
    define: { ART_DATA: JSON.stringify(urls) },
  })
).outputFiles[0].text;

fs.writeFileSync(
  output,
  read("index.html")
    .replace("/*CSS*/", () => css)
    .replace("/*JS*/", () => js.replaceAll("</script", "<\\/script")) +
    "\n<!--" +
    (read("FONT-LICENSE") + read("../node_modules/three/LICENSE")).replaceAll(
      "--",
      "- -",
    ) +
    "-->",
);
