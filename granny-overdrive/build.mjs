import fs from "node:fs";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
export async function bundle(debug = "") {
  const read = (f) => fs.readFileSync("src/" + f, "utf8");
  const code = read("main.js");
  const js = (
    await build({
      stdin: {
        contents: debug
          ? code.replaceAll("requestAnimationFrame(frame)", "") + debug
          : code,
        resolveDir: process.cwd() + "/src",
      },
      bundle: true,
      write: false,
      minify: true,
    })
  ).outputFiles[0].text;
  return (
    read("index.html")
      .replace("/*STYLE*/", () => read("style.css"))
      .replace("/*SCRIPT*/", () => js.replaceAll("</script", "<\\/script")) +
    "\n<!--" +
    fs
      .readFileSync("node_modules/three/LICENSE", "utf8")
      .replaceAll("--", "- -") +
    "-->"
  );
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.mkdirSync("docs", { recursive: true });
  fs.writeFileSync("docs/index.html", await bundle());
}
