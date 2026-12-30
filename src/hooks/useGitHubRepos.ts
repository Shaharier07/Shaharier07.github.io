import { useEffect, useState } from 'react';
import saved from '../data/github.json';
import { site } from '../data/site';

export type Repo = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  pushed_at: string;
};
type Result = { repos: Repo[]; live: boolean; savedAt: string };

const initial: Result = { repos: saved.repos, live: false, savedAt: saved.savedAt };
let request: Promise<Result> | undefined;

async function load(): Promise<Result> {
  const res = await fetch(`https://api.github.com/users/${site.githubUser}/repos?per_page=100&sort=pushed`);
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const all: (Repo & { fork: boolean })[] = await res.json();
  return { ...initial, live: true, repos: all.filter((r) => !r.fork && r.name !== site.githubUser) };
}

/** Starts with the saved list, then swaps in the live one. If GitHub is unreachable, the saved list stays. */
export function useGitHubRepos() {
  const [result, setResult] = useState(initial);
  useEffect(() => {
    let mounted = true;
    request ??= load().catch(() => initial);
    void request.then((r) => mounted && setResult(r));
    return () => void (mounted = false);
  }, []);
  return result;
}
