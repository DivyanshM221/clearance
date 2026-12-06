// Usage: node scripts/validate-guides.ts [file...]   (defaults to all src/data/guides/*.json)
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { StoredGuide } from "../src/lib/schema.ts";

const dir = "src/data/guides";
const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => join(dir, f));
let bad = 0;
for (const f of files) {
  const r = StoredGuide.safeParse(JSON.parse(readFileSync(f, "utf8")));
  if (r.success) {
    const g = r.data;
    const ids = new Set(g.useCases.map((u) => u.id));
    const dangling = [...g.stages.flatMap((s) => s.appliesTo), ...g.requirements.flatMap((x) => x.appliesTo)].filter((i) => !ids.has(i));
    if (!ids.has(g.defaultUseCase) || dangling.length) {
      bad++;
      console.log(`✗ ${f}: unknown use-case ids: ${[g.defaultUseCase, ...dangling].filter((i) => !ids.has(i)).join(", ")}`);
    } else console.log(`✓ ${f}`);
  } else {
    bad++;
    console.log(`✗ ${f}`);
    for (const i of r.error.issues.slice(0, 15)) console.log(`   ${i.path.join(".")}: ${i.message}`);
  }
}
process.exit(bad ? 1 : 0);
