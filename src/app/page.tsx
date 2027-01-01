export const revalidate = 86400; // 24 hours

import { BentoSection } from '@/components/BentoSection';
import { HeroSection } from '@/components/HeroSection';
import { MinecraftSection } from '@/components/MinecraftSection';
import { RobloxSection } from '@/components/RobloxSection';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { PointerParallax } from '@/components/ui/pointer-parallax';
import { modAccounts } from '@/data/social';
import { fetchModsOverview } from '@/lib/mods';

export default async function Home() {
  const { icons, totalDownloads } = await fetchModsOverview(modAccounts);

  return (
    <>
      <SiteHeader />
      <main>
        <div className="flow-root bg-frame">
          <HeroSection />
          <MinecraftSection icons={icons} />
        </div>
        <RobloxSection />
        <BentoSection totalDownloads={totalDownloads} />
      </main>
      <SiteFooter />
      <PointerParallax />
    </>
  );
}
