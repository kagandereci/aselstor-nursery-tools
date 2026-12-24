import { build } from "esbuild";
import { readFile, writeFile, mkdir } from "node:fs/promises";
const read = (p) => readFile(p, "utf8");
const result = await build({
  entryPoints: ["src/app.js"],
  bundle: true,
  minify: true,
  write: false,
  metafile: true,
});
const used = new Set(
  Object.keys(result.metafile.inputs)
    .filter((p) => p.startsWith("node_modules"))
    .map((p) => p.split("/")[1]),
);
let notices = await read("LICENSE");
for (const name of used) {
  const file = { qrcode: "license", dijkstrajs: "LICENSE.md" }[name];
  if (!file) throw Error(name);
  notices +=
    "\n\n" + name + "\n" + (await read("node_modules/" + name + "/" + file));
}
const readCss = await read("src/style.css");
const html = (await read("src/page.html"))
  .replace("/*style*/", () => readCss)
  .replace("<!--license-->", () =>
    notices.replaceAll("&", "&amp;").replaceAll("<", "&lt;"),
  )
  .replace("/*app*/", () =>
    result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  );
await mkdir("dist", { recursive: true });
await writeFile("dist/Aselstor-Community.html", html);
