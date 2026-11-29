// @effect-diagnostics nodeBuiltinImport:off
// Configures `core.hooksPath` to `.githooks` in the repository config so `.githooks/pre-commit` runs gitleaks on every
// commit across all worktrees. `node scripts/worktree-setup.ts` and `pnpm install` (`prepare`) run it automatically.
//
// Plain Node, no dependencies: it runs before anything is installed.
import { git } from "./worktreeSetup.ts";

export const GIT_HOOKS_PATH = ".githooks";

export type GitHooksResult =
  | { readonly kind: "unchanged" }
  | { readonly kind: "configured"; readonly message: string }
  | { readonly kind: "failed"; readonly message: string };

/** Sets `core.hooksPath` to `.githooks` in the repository config of the checkout at `root`. Already set: writes nothing. */
export const configureGitHooks = (root: string): GitHooksResult => {
  const current = git(["-C", root, "config", "--local", "--get", "core.hooksPath"]).out;
  if (current === GIT_HOOKS_PATH) return { kind: "unchanged" };
  const set = git(["-C", root, "config", "--local", "core.hooksPath", GIT_HOOKS_PATH]);
  if (!set.ok) return { kind: "failed", message: `could not set core.hooksPath: ${set.err}` };
  return {
    kind: "configured",
    message: `set core.hooksPath to ${GIT_HOOKS_PATH} (runs gitleaks secret scan on commit)`,
  };
};
