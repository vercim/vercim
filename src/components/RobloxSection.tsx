import { ArtSlot } from '@/components/ui/art-slot';
import { ProjectSlot } from '@/components/ui/project-slot';
import { SectionIcons } from '@/components/ui/section-icons';

const robloxIcons = [
  { title: 'Roblox', iconUrl: '/roblox.png' },
  { title: 'Roblox Studio', iconUrl: '/roblox-studio.png' },
];

export function RobloxSection() {
  return (
    <div className="flow-root bg-linear-to-b/srgb from-frame to-dark">
      <section
        id="games"
        className="showcase framed-section roblox-showcase"
        aria-labelledby="games-title"
      >
        <div className="roblox-content">
          <div className="showcase-copy">
            <SectionIcons icons={robloxIcons} unoptimized />

            <h2 id="games-title" className="display-type text-balance">
              Roblox development
            </h2>

            <p className="paragraph-copy">
              I develop stable systems and modules, complete with error handling
              mechanisms and comprehensive documentation. I also design and implement
              dynamic user interfaces. I have experience working with Blender character animation.
            </p>
          </div>

          <div className="roblox-projects">
            <ProjectSlot className="z-1" />
            <ProjectSlot className="mt-[17%] justify-self-end" />
          </div>
        </div>

        <div className="roblox-visuals">
          <ProjectSlot />
          <ArtSlot
            parallax="roblox"
            src="/char_rbx.png"
            alt="My Roblox character"
            sizes="(width < 42.5rem) min(calc(100vw - 1rem), 70svh), 50vw"
            width={2069}
            height={1495}
          />
        </div>
      </section>
    </div>
  );
}
