import fs from "node:fs";
import { createParser } from "@openuidev/lang-core";

const spec = JSON.parse(fs.readFileSync("src/generated/spec.json", "utf8"));
const file = process.argv[2];
const program = file
  ? fs.readFileSync(file, "utf8")
  : fs.readFileSync("src/app/preview/page.tsx", "utf8").match(/const PROGRAM = `([\s\S]*?)`;/)[1];

const result = createParser(spec.schema, spec.root).parse(program);
console.log("errors:", JSON.stringify(result.meta.errors, null, 2));
console.log("unresolved:", result.meta.unresolved, "orphaned:", result.meta.orphaned, "incomplete:", result.meta.incomplete);
