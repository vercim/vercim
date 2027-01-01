export const revalidate = 21600; // 6 hours

import { BentoSection } from '@/components/BentoSection';
import { HeroSection } from '@/components/HeroSection';
import { MinecraftSection } from '@/components/MinecraftSection';
import { RobloxSection } from '@/components/RobloxSection';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { PointerParallax } from '@/components/ui/pointer-parallax';
import { SoundEffects } from '@/components/ui/sound-effects';
import { modAccounts } from '@/data/social';
import { fetchModsOverview } from '@/lib/mods';

export default async function Home() {
  const { projects, totalDownloads } = await fetchModsOverview(modAccounts);

  return (
    <>
      <SiteHeader />
      <main>
        <div className="flow-root bg-frame">
          <HeroSection />
          <MinecraftSection projects={projects} />
        </div>
        <RobloxSection />
        <BentoSection totalDownloads={totalDownloads} />
      </main>
      <SiteFooter />
      <PointerParallax />
      <SoundEffects />
    </>
  );
}
