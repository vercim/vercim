import { CloudShader } from '@/components/ui/cloud-shader';
import { ContactList } from '@/components/ui/contact-list';
import { HeroCloudText } from '@/components/ui/hero-cloud-text';
import { contacts } from '@/data/social';

const contactMaskId = 'hero-contact-clouds';
const paragraphMaskId = 'hero-paragraph-clouds';
const maskCanvasIds = [contactMaskId, paragraphMaskId];

export function HeroSection() {
  return (
    <section id="hero" className="framed-section hero-card text-on-sky">
      <div
        className="absolute inset-0 -z-1 bg-linear-to-b/srgb from-sky-top to-sky-bottom"
        aria-hidden="true"
      >
        <CloudShader maskCanvasIds={maskCanvasIds} />
      </div>

      <svg className="absolute size-0" aria-hidden="true">
        <filter id="hero-cloud-text-mask" colorInterpolationFilters="sRGB">
          {/* Blue controls cloud contrast. Green forces selected glyphs to black. */}
          <feColorMatrix values="
            0 -1.2 1.45 0 -0.25
            0 -1.2 1.45 0 -0.25
            0 -1.2 1.45 0 -0.25
            1.1 1.1 0 0 0
          " />
        </filter>
      </svg>

      <ContactList maskId={contactMaskId} usernames={contacts} />
      <HeroCloudText maskId={paragraphMaskId} alignEnd>
        <p className="paragraph-copy hero-copy text-right">
          {'I love to make inspiring and astonishing things.\nSend me a message if u want but please be concise :)'}
        </p>
      </HeroCloudText>
    </section>
  );
}
