import { fetchCurseForgeProjects } from '@/lib/curseforge';
import { staticModIcon } from '@/lib/mod-icon';
import { fetchModrinthProjects } from '@/lib/modrinth';

export interface ModProject {
  title: string;
  iconUrl: string | null;
  downloads: number;
  link?: string;
}

export interface ModsOverview {
  projects: ModProject[];         // Most downloaded first.
  totalDownloads: number | null;
}

// "Drag It!" and "Drag It" are the same project.
function titleKey(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Union of both platforms, matched by title: a project published on only one
// of them is kept. Modrinth goes first, so its icon wins when a project is on both.
export async function fetchModsOverview(accounts: {
  modrinth: string;
  curseforge: string;
}): Promise<ModsOverview> {
  const results = await Promise.all([
    fetchModrinthProjects(accounts.modrinth),
    fetchCurseForgeProjects(accounts.curseforge),
  ]);

  const byTitle = new Map<string, ModProject>();

  for (const result of results) {
    if (result.status !== 'success') continue;

    for (const project of result.projects) {
      const key = titleKey(project.title);
      const known = byTitle.get(key);

      if (known) {
        known.downloads += project.downloads;
        known.iconUrl ??= project.iconUrl;
        known.link ??= project.link;
      } else {
        byTitle.set(key, { ...project });
      }
    }
  }

  const projects = [...byTitle.values()].sort((first, second) => second.downloads - first.downloads);

  return {
    totalDownloads: results.every((result) => result.status === 'success')
      ? projects.reduce((total, project) => total + project.downloads, 0)
      : null,
    projects: await Promise.all(projects.map(async (project) => ({
      ...project,
      iconUrl: await staticModIcon(project.iconUrl),
    }))),
  };
}
