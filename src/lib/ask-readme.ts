/** README cleaning + heading chunking for the /ask corpus. Kept dependency-free
 * so scripts/check-ask-search.ts can import it under plain Node. */

export type ReadmeChunk = {
  id: string;
  title: string;
  url: string;
  text: string;
};

const GITHUB_ORG = "bulsutools";
const CHUNK_MAX_CHARS = 1800;

/** Remove fenced code blocks only when the closing fence matches the opener's
 * character, is at least as long, and has no trailing content. */
function stripCodeFences(text: string): string {
  const out: string[] = [];
  let fenceChar = "";
  let fenceLen = 0;
  for (const line of text.split("\n")) {
    if (!fenceChar) {
      const open = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
      if (open) {
        const char = open[1][0];
        const info = open[2] ?? "";
        // Backtick fences cannot contain backticks in their info string; that
        // pattern is an inline code span, not a fenced block opener.
        if (char === "`" && info.includes("`")) {
          out.push(line);
          continue;
        }
        fenceChar = char;
        fenceLen = open[1].length;
        continue;
      }
      out.push(line);
      continue;
    }
    const close = line.match(/^ {0,3}(`{3,}|~{3,})\s*$/);
    if (close && close[1][0] === fenceChar && close[1].length >= fenceLen) {
      fenceChar = "";
      fenceLen = 0;
    }
  }
  return out.join("\n");
}

function cleanMarkdown(text: string): string {
  const withoutFences = stripCodeFences(text);
  return withoutFences
    .replace(/<img[^>]*>/gi, " ")
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function splitBody(body: string, maxChars: number): string[] {
  if (body.length <= maxChars) return [body];
  const parts: string[] = [];
  let rest = body;
  while (rest.length > maxChars) {
    let cut = rest.lastIndexOf(" ", maxChars);
    if (cut < maxChars / 2) cut = maxChars;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

/** Split a README into heading-scoped chunks so the answer excerpt is useful,
 * not the logo/badge block at the top of the file. Long sections split across
 * chunks instead of being truncated, and short sections stay searchable. */
export function chunkReadme(repo: string, raw: string): ReadmeChunk[] {
  const cleaned = cleanMarkdown(raw);
  const sections: { heading: string; body: string }[] = [];
  let heading = `${repo} README`;
  let buf: string[] = [];
  const flush = () => {
    const body = buf.join("\n").trim();
    if (body.length > 0) sections.push({ heading, body });
    buf = [];
  };
  for (const line of cleaned.split("\n")) {
    const match = line.match(/^#{1,3}\s+(.+)$/);
    if (match) {
      flush();
      heading = match[1].trim();
    } else {
      buf.push(line);
    }
  }
  flush();
  if (!sections.length && cleaned.trim()) {
    sections.push({ heading: `${repo} README`, body: cleaned.trim() });
  }
  const chunks: ReadmeChunk[] = [];
  let index = 0;
  for (const section of sections) {
    const prefix = `${section.heading}. `;
    const bodyBudget = Math.max(200, CHUNK_MAX_CHARS - prefix.length);
    for (const part of splitBody(section.body, bodyBudget)) {
      chunks.push({
        id: `repo-${repo}-${index}`,
        title: `${repo}: ${section.heading}`,
        url: `https://github.com/${GITHUB_ORG}/${repo}`,
        text: `${prefix}${part}`.slice(0, CHUNK_MAX_CHARS),
      });
      index += 1;
    }
  }
  return chunks;
}
