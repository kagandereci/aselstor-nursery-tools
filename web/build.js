import { build } from "esbuild";
import { readFile, writeFile, mkdir } from "node:fs/promises";
const read = (path) => readFile(path, "utf8");
const result = await build({
  entryPoints: ["web/main.js"],
  loader: { ".csv": "text" },
  bundle: true,
  minify: true,
  write: false,
  alias: { "csv-parse/sync": "csv-parse/browser/esm/sync" },
  metafile: true,
});
const licenses = {
  "csv-parse": "LICENSE",
  qrcode: "license",
  dijkstrajs: "LICENSE.md",
};
const names = new Set(
  Object.keys(result.metafile.inputs)
    .filter((x) => x.startsWith("node_modules/"))
    .map((x) => x.split("/")[1]),
);
let notices = await read("LICENSE");
for (const name of names) {
  if (!licenses[name]) throw new Error("Missing license: " + name);
  notices +=
    "\n\n" +
    name +
    "\n" +
    (await read("node_modules/" + name + "/" + licenses[name]));
}
const html = (await read("web/page.html"))
  .replace("<!--credits-->", () =>
    notices.replaceAll("&", "&amp;").replaceAll("<", "&lt;"),
  )
  .replace("<!--bundle-->", () =>
    result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  );
await mkdir("dist", { recursive: true });
await writeFile("dist/Aselstor-Nursery-Tools.html", html);
