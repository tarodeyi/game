import fs from "node:fs";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

// Resolve game assets from this directory, even when launched from elsewhere.
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const output = fileURLToPath(new URL("../docs/index.html", import.meta.url));
fs.mkdirSync(new URL("../docs/", import.meta.url), { recursive: true });

const id = "cargo";
const title = "我的货物不能掉！";
const read = (f) => fs.readFileSync(f, "utf8");
const js = (
  await build({
    absWorkingDir: process.cwd(),
    entryPoints: [id + ".js"],
    bundle: true,
    minify: true,
    write: false,
    legalComments: "inline",
  })
).outputFiles[0].text;
const css = read("common.css") + read(id + ".css");
const font = fs.readFileSync(id + ".otf").toString("base64");
const html = `<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,viewport-fit=cover"><title>${title}</title><style>@font-face{font-family:Game;src:url(data:font/otf;base64,${font})}${css}</style><body class="${id}"><main><canvas id="view"></canvas><div id="layer"></div><aside></aside><div id="cover" hidden></div></main><script>${js.replaceAll("</script", "<\\/script")}</script><!--${[
  "FONT-LICENSE",
  "../node_modules/three/LICENSE",
  "../node_modules/cannon-es/LICENSE",
]
  .filter((f) => fs.existsSync(f))
  .map(read)
  .join("\n")
  .replaceAll("--", "- -")}--></body></html>`;

fs.writeFileSync(output, html);
