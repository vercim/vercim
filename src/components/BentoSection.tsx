import { FactAccordion } from '@/components/ui/fact-accordion';

export function BentoSection() {
  return (
    <section
      id="about"
      className="page-gutters flex items-center bg-dark py-14 text-on-dark desktop:min-h-svh desktop:py-20"
      aria-labelledby="about-title"
    >
      <div className="bento-layout">
        <div className="flex min-w-0 flex-col items-start gap-5">
          <h2 id="about-title" className="display-type max-w-[12ch] text-balance">
            Let’s get down to business
          </h2>
          <p className="paragraph-copy">
            Would you like to work with me? Here are a few facts about 
            me that might help you get to know me better and make a decision :)
          </p>
        </div>
        <FactAccordion />
      </div>
    </section>
  );
}
