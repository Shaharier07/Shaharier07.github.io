import { repoNotes } from '../../data/repositories';
import type { Repo } from '../../hooks/useGitHubRepos';

export const languageOf = (repo: Repo) => repo.language ?? 'Documents';
export const aboutOf = (repo: Repo) => repoNotes[repo.name]?.about ?? repo.description?.trim() ?? 'No description on GitHub';
export const isTesting = (repo: Repo) => !!repoNotes[repo.name]?.testing;

const [inner, outer, widest] = [15, 43, 10];

/**
 * One orbit for each language, from the inside out in the order of the list. Distances are in percent of the width of the drawing.
 * All places follow from the list alone, so the prerendered page and the browser agree.
 */
export function toOrbits(repos: Repo[]) {
  const languages = [...new Set(repos.map(languageOf))];
  const step = Math.min(widest, (outer - inner) / Math.max(1, languages.length - 1));
  return languages.map((language, k) => {
    const members = repos.filter((r) => languageOf(r) === language);
    // Steps that keep the bodies apart from their neighbours and from the names of the orbits when the page opens.
    const start = 235 + k * 162.5;
    return {
      language,
      // With few orbits the system stays large.
      radius: Number((inner + (step === widest ? (outer - inner - step * (languages.length - 1)) * 0.5 : 0) + k * step).toFixed(2)),
      seconds: 240 + k * 30,
      bodies: members.map((repo, i) => ({ repo, angle: Number(((start + (i * 360) / members.length) % 360).toFixed(1)) })),
    };
  });
}
export type Orbit = ReturnType<typeof toOrbits>[number];
