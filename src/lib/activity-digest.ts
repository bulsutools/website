// Build-time fallback for the /digest page. The worker in
// workers/activity-digest is the live JSON/cron service; when its route is not
// deployed yet (or returns HTML from Pages), the build can still compute the
// same digest from GitHub using GITHUB_TOKEN passed by the deploy workflow.
import {
  fetchDigest,
  listOrgRepos,
  digestHasActivity,
} from "../../workers/activity-digest/src/digest.js";

export interface DigestCommit {
  message: string;
  author: string;
  date: string;
  url: string;
}
export interface DigestPullRequest {
  number: number;
  title: string;
  url: string;
  author: string | null;
  state: string;
  merged: boolean;
  createdAt: string;
}
export interface DigestIssue {
  number: number;
  title: string;
  url: string;
  author: string | null;
  createdAt: string;
}
export interface DigestRelease {
  name: string | null;
  tagName: string;
  url: string;
  createdAt: string;
}
export interface DigestRepo {
  name: string;
  url: string;
  commits: DigestCommit[];
  pullRequests: DigestPullRequest[];
  issues: DigestIssue[];
  releases: DigestRelease[];
}
export interface Digest {
  generatedAt: string;
  since: string;
  repos: DigestRepo[];
}

const WINDOW_MS = 24 * 60 * 60 * 1000;

export async function buildActivityDigest(now = new Date()): Promise<Digest> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set for the build");
  const since = new Date(now.getTime() - WINDOW_MS).toISOString();
  const repoNames = (await listOrgRepos(token)) as string[];
  const digest = await fetchDigest(token, repoNames, since, now.toISOString());
  return digest as Digest;
}

export { digestHasActivity };
