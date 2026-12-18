// Builds setup/index.html: injects the app's own fonts so the guide matches the app.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const d = path.dirname(fileURLToPath(import.meta.url));
const app = fs.readFileSync(path.join(d, "..", "app", "index.html"), "utf8");
const fonts = [...app.matchAll(/@font-face\{[^}]*\}/g)].map((m) => m[0]).join("\n");
fs.writeFileSync(path.join(d, "index.html"), fs.readFileSync(path.join(d, "template.html"), "utf8").replace("/*FONTS*/", fonts));
console.log("setup/index.html written");
