const fs = require("node:fs")
const { buildSync } = require("esbuild")
const result = buildSync({
  entryPoints: ["game.js"],
  bundle: true,
  loader: { ".mp3": "dataurl", ".webp": "dataurl" },
  target: "es2018",
  minify: true,
  write: false,
})
const template = fs.readFileSync("page.html", "utf8")
const html =
  template +
  "<script>" +
  result.outputFiles[0].text +
  "</script>\n</body></html>\n"
fs.mkdirSync("dist", { recursive: true })
for (const file of ["index.html", "dist/index.html"])
  fs.writeFileSync(file, html)
console.log("Built standalone index.html and dist/index.html")
