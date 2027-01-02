/**
 * Runnable check for the /ask retrieval logic (src/lib/ask-search.ts).
 *
 *   node --experimental-strip-types scripts/check-ask-search.ts
 *
 * Synthetic chunks keep this deterministic; it does not need the built
 * corpus or network. Exits non-zero on failure.
 */
import assert from "node:assert/strict";
import {
  MIN_SCORE,
  searchChunks,
  tokenize,
  type AskChunk,
} from "../src/lib/ask-search.ts";
import { chunkReadme } from "../src/lib/ask-readme.ts";

const chunks: AskChunk[] = [
  {
    id: "tools-overview",
    title: "bulsu.tools tools",
    url: "https://bulsu.tools/#tools",
    text: "bulsu.tools builds free open-source tools: Geary handbook, GWA Calculator, Room TBA map.",
  },
  {
    id: "tool-geary",
    title: "Geary",
    url: "https://geary.bulsu.tools",
    text: "The student-managed handbook for BulSU. Guides on enrollment, academics, documents and scholarships.",
  },
  {
    id: "tool-gwa",
    title: "GWA Calculator",
    url: "https://gwa-calculator.bulsu.tools",
    text: "Compute your General Weighted Average and estimate eligibility for the Gold Gear Awards.",
  },
  {
    id: "repo-geary",
    title: "geary README",
    url: "https://github.com/bulsutools/geary",
    text: "Geary is a static site with guides. Contribute by opening a pull request. See CONTRIBUTING.md.",
  },
];

// Tokenization
assert.deepEqual(tokenize("What tools does bulsutools have?"), [
  "tool",
  "bulsu",
]);
assert.deepEqual(tokenize("enrollment"), ["enroll"]);

// Known-answer retrieval
const tools = searchChunks(chunks, "What tools does bulsutools have?");
assert.equal(tools[0]?.chunk.id, "tools-overview");

const gwa = searchChunks(chunks, "how do I compute my GWA");
assert.equal(gwa[0]?.chunk.id, "tool-gwa");

// Prefix/stem matching: "contributing" must find "contributors"-style text
const contrib = searchChunks(chunks, "who do I talk to about contributing");
assert.equal(contrib[0]?.chunk.id, "repo-geary");

// Out-of-scope queries return nothing instead of a weak match
assert.equal(searchChunks(chunks, "what is the capital of france").length, 0);
assert.equal(searchChunks(chunks, "asdkfj qwzxcv").length, 0);
assert.equal(searchChunks(chunks, "").length, 0);

// Sanity: threshold is above zero so empty queries cannot pass
assert.ok(MIN_SCORE > 0);

// README chunking strips badges/HTML and splits on headings, not one 6k blob.
const readme = chunkReadme(
  "geary",
  "<div align=\"center\"><img src=\"logo.png\"></div>\n# Geary\n[![Build](https://img.shields.io/x)](https://ci)\n\nGeary is the BulSU student handbook with guides.\n\n## Contributing\nOpen a pull request with a guide fix.",
);
assert.ok(readme.length >= 2, "README splits into sections");
assert.ok(readme.every((c) => !c.text.includes("<div") && !c.text.includes("shields.io")), "markup and badges stripped");
assert.ok(readme.some((c) => c.title === "geary: Contributing"), "heading becomes chunk title");

// Div text survives tag stripping; short sections survive; long sections split; later sections survive.
const edge = chunkReadme(
  "repo",
  "<div>Readable intro sentence here.</div>\n\n## License\nSee LICENSE.\n\n## Long\n" +
    "word ".repeat(700) +
    "\n\n## Late\nFinal section keyword zebra.",
);
assert.ok(edge.some((c) => c.text.includes("Readable intro sentence")), "div text preserved");
assert.ok(edge.some((c) => c.text.includes("See LICENSE.")), "short section retained");
assert.ok(edge.filter((c) => c.title === "repo: Long").length > 1, "long section split");
assert.ok(edge.some((c) => c.text.includes("zebra")), "later section retained");
const fenced = chunkReadme("repo", "Before.\n````md\n```js\ninner\n```\nAfter fence.\n````\nAfter block.");
assert.ok(fenced[0].text.includes("After block."), "closing fence matches opening length");
assert.ok(fenced.every((c) => !c.text.includes("inner") && !c.text.includes("After fence.")), "fenced content removed");
const inline = chunkReadme("repo", "Before.\n```literal```\nRecovery prose stays.");
assert.ok(inline.some((c) => c.text.includes("Recovery prose stays.")), "inline code span is not a fence opener");

console.log("check-ask-search: ok");
