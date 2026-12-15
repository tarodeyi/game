import fs from "node:fs";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

// Resolve game assets from this directory, even when launched from elsewhere.
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const output = fileURLToPath(new URL("../docs/index.html", import.meta.url));
fs.mkdirSync(new URL("../docs/", import.meta.url), { recursive: true });
let read = (p) => fs.readFileSync(p, "utf8"),
  data = (p) => fs.readFileSync(p).toString("base64");
let js = (
  await build({
    absWorkingDir: process.cwd(),
    entryPoints: ["main.js"],
    bundle: true,
    write: false,
    minify: true,
    plugins: [
      {
        name: "music",
        setup(b) {
          b.onLoad({ filter: /audio\.js$/ }, (a) => ({
            contents: read(a.path).replace(
              /["']__RECORDINGS__["']/,
              JSON.stringify([0, 1, 2, 3].map((n) => data(n + ".mp3"))),
            ),
          }));
        },
      },
    ],
  })
).outputFiles[0].text;
fs.writeFileSync(
  output,
  read("index.html")
    .replace("FONT_DATA", data("type.otf"))
    .replace("/*BUNDLE*/", () => js) +
    "\n<!--\n" +
    (read("FONT-LICENSE") + read("../node_modules/three/LICENSE")).replaceAll(
      "--",
      "- -",
    ) +
    "\n-->",
);
