// The GitHub permissions t3flare asks for (ADR-0013).
// One list per kind of token (Container, skill fetch, update dispatch), so a permission the App gains reaches such a token
// only by being added to its list on purpose. The Environment token is the exception: it takes all the installation grants.

/** A permission's level (on a repository, an organization, an enterprise or the account). */
export type GitHubPermissionLevel = "read" | "write" | "admin";

/** A set of GitHub permissions: each permission's name and its level. */
export type GitHubPermissions = Readonly<Record<string, GitHubPermissionLevel>>;

/**
 * What the App asks for when it is registered: minimal repository-only permissions covering cloning/pushing, PRs,
 * issues, commit checks/statuses, opted-in workflow pushes, and optional in-app update dispatches. No organization,
 * enterprise, account, administration, or secrets permissions are requested. Each token narrows this further, except
 * the Environment token, which takes what the installation grants (bounded by this list).
 */
export const GITHUB_APP_PERMISSIONS = {
  actions: "write",
  checks: "read",
  contents: "write",
  issues: "write",
  metadata: "read",
  pull_requests: "write",
  statuses: "read",
  workflows: "write",
} as const satisfies GitHubPermissions;

/**
 * A Workspace's Container token (git and gh there; the agent can read it): one repo, code and pull requests writable,
 * as before SPI-992 (owner, 2026-11-12, back to stock: no push gateway). No `workflows` unless the Workspace is opted
 * in (`CONTAINER_WORKFLOWS_PERMISSIONS`).
 */
export const CONTAINER_GITHUB_PERMISSIONS = {
  contents: "write",
  pull_requests: "write",
  metadata: "read",
} as const satisfies GitHubPermissions;

/** A Container token for a Workspace the owner opted in to changing CI. */
export const CONTAINER_WORKFLOWS_PERMISSIONS = {
  ...CONTAINER_GITHUB_PERMISSIONS,
  workflows: "write",
} as const satisfies GitHubPermissions;

/** The Container token's permissions for a Workspace, by its `workflows` opt-in. */
export const containerGitHubPermissions = (workflows: boolean): GitHubPermissions =>
  workflows ? CONTAINER_WORKFLOWS_PERMISSIONS : CONTAINER_GITHUB_PERMISSIONS;

/**
 * The Environment DO's own token for t3's PR and issue features: every permission the installation grants (owner,
 * 2026-11-26: t3's tools act as the owner would), so `undefined`, which a mint reads as the installation's own. It never
 * reaches a Container or a Session; a Container's token keeps its narrow list, since the agent can read it.
 */
export const ENVIRONMENT_GITHUB_PERMISSIONS = undefined;

/**
 * The Environment DO's token for t3's lookup of a repository a Project is added from (SPI-1398): that one repo's
 * metadata, for its clone URLs, and nothing else. Kept by the Environment DO's minters until it expires and reused for
 * the same repo's next lookup; never a Container's or a Session's.
 */
export const REPOSITORY_LOOKUP_GITHUB_PERMISSIONS = {
  metadata: "read",
} as const satisfies GitHubPermissions;

/**
 * The Environment DO's token for reading Environment skills from GitHub (SPI-1148, ADR-0033): one repo's contents, read
 * only, used for the fetch's own requests and dropped. Scoped to an installed repo, it also reads public repos outside
 * the installation (docs-archive-1:docs/steps/spi-1001-env-plan.md §1, R1).
 */
export const SKILL_FETCH_GITHUB_PERMISSIONS = {
  contents: "read",
  metadata: "read",
} as const satisfies GitHubPermissions;

/**
 * The Environment DO's token for an in-app Update (ADR-0037): dispatch t3flare's bump workflows and read their runs, on
 * the repository the update target names only. Minted per dispatch and per poll, used for those
 * requests and dropped; never a Container's or a Session's.
 */
export const UPDATE_DISPATCH_GITHUB_PERMISSIONS = {
  actions: "write",
  metadata: "read",
} as const satisfies GitHubPermissions;
