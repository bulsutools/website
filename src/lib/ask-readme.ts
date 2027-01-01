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

function cleanMarkdown(text: string): string {
  return text
    .replace(/<div[\s\S]*?<\/div>/gi, " ")
    .replace(/<img[^>]*>/gi, " ")
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
}

/** Split a README into heading-scoped chunks so the answer excerpt is useful,
 * not the logo/badge block at the top of the file. */
export function chunkReadme(repo: string, raw: string): ReadmeChunk[] {
  const cleaned = cleanMarkdown(raw);
  const sections: { heading: string; body: string }[] = [];
  let heading = `${repo} README`;
  let buf: string[] = [];
  const flush = () => {
    const body = buf.join("\n").trim();
    if (body.length >= 20) sections.push({ heading, body });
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
  return sections.slice(0, 12).map((section, index) => ({
    id: `repo-${repo}-${index}`,
    title: `${repo}: ${section.heading}`,
    url: `https://github.com/${GITHUB_ORG}/${repo}`,
    text: `${section.heading}. ${section.body}`.slice(0, CHUNK_MAX_CHARS),
  }));
}
