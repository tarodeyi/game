import fs from "node:fs";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

// Resolve game assets from this directory, even when launched from elsewhere.
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const output = fileURLToPath(new URL("../docs/index.html", import.meta.url));
fs.mkdirSync(new URL("../docs/", import.meta.url), { recursive: true });
const read = (p) => fs.readFileSync(p, "utf8"),
  root = "../node_modules/@fontsource/noto-sans-sc/";
const fonts = read(root + "900.css")
  .split("}")
  .filter(
    (s) =>
      s.includes("unicode-range") &&
      [..."进化飞车"].some((ch) =>
        s
          .split("unicode-range: ")[1]
          .trim()
          .slice(0, -1)
          .split(",")
          .some((r) => {
            const [a, b = a] = r
              .slice(2)
              .split("-")
              .map((n) => parseInt(n, 16));
            return a <= ch.codePointAt(0) && ch.codePointAt(0) <= b;
          }),
      ),
  )
  .map(
    (s) =>
      s.split("src:")[0] +
      "src:url(data:font/woff2;base64," +
      fs
        .readFileSync(root + s.match(/url\((.+?woff2)\)/)[1])
        .toString("base64") +
      ') format("woff2");unicode-range:' +
      s.split("unicode-range:")[1] +
      "}",
  )
  .join("");
const js = (
  await build({
    absWorkingDir: process.cwd(),
    entryPoints: ["race.js"],
    bundle: true,
    write: false,
    minify: true,
    legalComments: "inline",
  })
).outputFiles[0].text;
fs.writeFileSync(
  output,
  read("index.html")
    .replace("/*FONT*/", () => fonts)
    .replace("/*GAME*/", () => js)
    .replace(
      "LICENSES",
      () =>
        read(root + "LICENSE") + "\n" + read("../node_modules/three/LICENSE"),
    ),
);
