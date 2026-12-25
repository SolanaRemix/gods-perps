const SHA = /^[0-9a-f]{7,64}$/i;
const REF = /^[A-Za-z0-9._/-]{1,80}$/;

export type PublicBuildVersion = {
  commit: string | null;
  ref: string | null;
};

/** Public provenance only. Anything that is not a git SHA or a simple ref is dropped. */
export function publicBuildVersion(env: Record<string, string | undefined>): PublicBuildVersion {
  const commit = env.VERCEL_GIT_COMMIT_SHA;
  const ref = env.VERCEL_GIT_COMMIT_REF;
  return {
    commit: commit && SHA.test(commit) ? commit : null,
    ref: ref && REF.test(ref) ? ref : null,
  };
}
