import { ArtSlot } from '@/components/ui/art-slot';
import { ProjectShowcase, ProjectSlot } from '@/components/ui/project-slot';
import { SectionIcons } from '@/components/ui/section-icons';
import gameplay from '@/data/gameplay.json';
import { modAccounts } from '@/data/social';
import { fetchModsOverview } from '@/lib/mods';

export async function MinecraftSection() {
  const { projects } = await fetchModsOverview(modAccounts);
  const icons = projects.flatMap(({ title, iconUrl, link }) => (
    iconUrl ? [{ title, iconUrl, link }] : []
  ));

  return (
    <ProjectShowcase
      clips={gameplay.minecraft}
      id="mods"
      className="showcase minecraft-showcase page-gutters overflow-hidden max-desktop:gap-12"
      aria-labelledby="mods-title"
    >
      <div className="showcase-copy text-black">
        <SectionIcons icons={icons} />

        <h2 id="mods-title" className="display-type text-balance">
          Minecraft modding
        </h2>

        <p className="paragraph-copy">
          My release workflow automatically builds, publishes, and notifies users. 
          I use modern tools for multiloader and muliversional development, and i 
          also provide full documentation, which makes it easier to release future updates.
        </p>

        <div className="minecraft-projects">
          <ProjectSlot className="desktop:mt-[22%]" />
          <ProjectSlot />
        </div>
      </div>

      <ArtSlot
        parallax="minecraft"
        src="/char_mc.png"
        alt="My Minecraft character"
        sizes="(width < 42.5rem) min(100vw, 44svh), min(60svh, 34vw)"
        width={1175}
        height={1855}
      />
    </ProjectShowcase>
  );
}
