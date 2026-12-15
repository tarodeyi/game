import fs from "node:fs";
import { fileURLToPath } from "node:url";

// Resolve game assets from this directory, even when launched from elsewhere.
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const output = fileURLToPath(new URL("../docs/index.html", import.meta.url));
fs.mkdirSync(new URL("../docs/", import.meta.url), { recursive: true });

const read = (name) => fs.readFileSync(name, "utf8");
let html = read("layout.html");
for (const part of ["poster", "road", "paint", "play"]) {
  html = html.replace("/*" + part + "*/", () => read(part + ".js"));
}
html = html.replace("/*FONT*/", fs.readFileSync("type.otf").toString("base64"));
html = html.replace(
  "<!--LICENSE-->",
  () => "<!--\n" + read("FONT-LICENSE").replaceAll("--", "- -") + "\n-->",
);
fs.writeFileSync(output, html);
