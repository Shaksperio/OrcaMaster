import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = "pages-contingency";
const extensions = [".tsx", ".ts", ".css", ".html"];
const files = readdirSync(root).filter(name => extensions.some(ext => name.endsWith(ext)));
const source = files.map(name => readFileSync(join(root, name), "utf8")).join("\n");
const forbidden = ["/api/trpc", "workers.dev", "cloudflareaccess.com", "signout-with-chatgpt"];
const found = forbidden.filter(token => source.includes(token));
if (found.length) {
  console.error("Contingency build references production services:", found.join(", "));
  process.exit(1);
}
for (const required of ["localStorage", "AMBIENTE CONTINGENTE", "DADOS LOCAIS DE TESTE"]) {
  if (!source.includes(required)) {
    console.error("Missing contingency safeguard:", required);
    process.exit(1);
  }
}
console.log("Contingency isolation checks passed.");
