/**
 * Site identity and repository coordinates.
 *
 * On Vercel the repository is read from the build environment, so a fork or a
 * renamed repository links to itself without any configuration.
 */
const owner = process.env.VERCEL_GIT_REPO_OWNER || "Emperia-Dot-Dev";
const repo = process.env.VERCEL_GIT_REPO_SLUG || "learn";

export const site = {
  name: "Learn X",
  fullName: "Learn X by Emperia Dot Dev",
  tagline: "Learn anything. Share everything.",
  description:
    "An open library of courses, tutorials, roadmaps, quizzes and PDFs. Written by the community, reviewed on GitHub, free for everyone.",
  url: "https://learn.emperia.dev",
  organization: { name: "Emperia Dot Dev", url: "https://emperia.dev", email: "contact@emperia.dev" },
} as const;

/** Branch that holds published content. Edit links always target it. */
const branch = "main";
const repoUrl = `https://github.com/${owner}/${repo}`;

const encodePath = (path: string) => path.split("/").map(encodeURIComponent).join("/");

export const github = {
  url: repoUrl,
  forkUrl: `${repoUrl}/fork`,
  issuesUrl: `${repoUrl}/issues/new/choose`,
  reportUrl: `${repoUrl}/issues/new?template=2-report-mistake.yml`,
  pullsUrl: `${repoUrl}/pulls`,
  contributorsUrl: `${repoUrl}/graphs/contributors`,
  /** View a repository file or folder. */
  tree: (path: string) => `${repoUrl}/tree/${branch}/${encodePath(path)}`,
  blob: (path: string) => `${repoUrl}/blob/${branch}/${encodePath(path)}`,
  /** GitHub's editor; visitors without write access get a fork automatically. */
  edit: (path: string) => `${repoUrl}/edit/${branch}/${encodePath(path)}`,
  newFileBase: `${repoUrl}/new/${branch}`,
} as const;
