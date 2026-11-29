import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildSampleTranscripts, renderTranscripts } from "../src/samples";

const transcripts = await buildSampleTranscripts();
const markdown = renderTranscripts(transcripts);
const out = resolve(process.cwd(), "docs/sample-transcripts.md");
mkdirSync(resolve(process.cwd(), "docs"), { recursive: true });
writeFileSync(out, markdown);
console.log(out);
console.log(`Wrote ${transcripts.length} local stand-in transcripts.`);
console.log("A live Workers AI call from this environment returned HTTP 401, so these samples were not regenerated from the model.");
