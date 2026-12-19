import fs from "node:fs";
import { build } from "esbuild";
const read = (f) => fs.readFileSync(f, "utf8");
async function bundle(entry) {
  return (
    await build({
      entryPoints: ["src/" + entry + ".js"],
      minify: true,
      write: false,
      bundle: true,
      format: "iife",
      target: "es2022",
    })
  ).outputFiles[0].text;
}
let css = read("src/style.css");
const assets = {};
for (let f of fs.readdirSync("assets")) {
  if (!/\.(webp|glb|woff2)$/.test(f)) continue;
  let data = fs.readFileSync("assets/" + f).toString("base64");
  if (f.endsWith("glb")) assets[f.split(".")[0]] = data;
  else
    css = css.replaceAll(
      "asset:" + f,
      "data:" +
        (f.endsWith("webp") ? "image/webp" : "font/woff2") +
        ";base64," +
        data,
    );
}
assets.worker = await bundle("ai");
const awaited = await bundle("main");
const html = read("src/page.html")
  .replace("/*css*/", () => css)
  .replace(
    "/*js*/",
    () => "const FILES=" + JSON.stringify(assets) + ";" + awaited,
  );

fs.writeFileSync("index.html", html);
fs.writeFileSync(
  "LICENSES.txt",
  ["three", "@fontsource/ma-shan-zheng", "@fontsource/zhi-mang-xing"]
    .map((n) => read("node_modules/" + n + "/LICENSE"))
    .join("\n"),
);
fs.appendFileSync(
  "index.html",
  "\n<!--\n" + read("LICENSES.txt").replaceAll("--", "—") + "\n-->",
);
