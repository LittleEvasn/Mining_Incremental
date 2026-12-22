// Assemble a portable practice build without bundling the room server.
const fs = require("node:fs");
const path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
let html = read("index.html").replace(
  /<link rel="stylesheet" href="style.css"\s*\/?>/,
  () => "<style>" + read("style.css") + "</style>",
);
for (const f of ["game.js", "client.js"])
  html = html.replace(
    '<script src="' + f + '"></script>',
    () => "<script>" + read(f) + "</script>",
  );
if (html.includes("<script src=") || html.includes('href="style.css"'))
  throw Error("Missing local asset");
const out = path.resolve(process.argv[2] || "Fallbreak-Practice.html");
fs.writeFileSync(out, html);
console.log(out);
