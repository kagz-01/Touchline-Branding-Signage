import { Reveal } from './Reveal';

type Step = {
  number: string;
  title: string;
  description: string;
};

const DEFAULT_HUB_STEPS: Step[] = [
  {
    number: '01',
    title: 'Share your project brief',
    description:
      'Tell us what you need, the quantity, and when it is required so we can scope your quote.',
  },
  {
    number: '02',
    title: 'Confirm the details',
    description:
      'We align on specifications, artwork, pricing, and timing before production begins.',
  },
  {
    number: '03',
    title: 'Produce and hand over',
    description:
      'We make or source to spec, check the finished work, then arrange delivery or installation.',
  },
];

export function HowItWorks({
  steps = DEFAULT_HUB_STEPS,
  kicker = 'HOW IT WORKS',
  headline,
}: {
  steps?: Step[];
  kicker?: string;
  headline?: string;
}) {
  return (
    <section className="section-py bg-[var(--bg-soft)]">
      <div className="max-w-content mx-auto px-6">
        <Reveal>
          <div className="mb-8 text-left sm:mb-12 md:text-center">
            <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-text)]">
              {kicker}
            </p>
            <h2 className="font-display text-3xl text-[var(--text)] md:text-4xl">
              {headline ?? (
                <>
                  From brief to <span className="accent-word">delivery</span>
                </>
              )}
            </h2>
          </div>
        </Reveal>

        <div className="relative">
          <div
            className="absolute bottom-[22px] left-[21px] top-[22px] w-px bg-[var(--accent)] opacity-20 md:hidden"
            aria-hidden="true"
          />
          <div
            className="absolute left-[16.67%] right-[16.67%] top-8 hidden h-px bg-[var(--accent)] opacity-20 md:block"
            aria-hidden="true"
          />

          <ol className="relative grid list-none gap-4 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <li key={step.number}>
              <Reveal delay={i * 120}>
                <div className="relative flex items-start gap-4 text-left md:block md:text-center">
                  <div className="relative z-10 mb-0 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--surface)] md:mx-auto md:mb-6 md:h-16 md:w-16">
                    <span className="font-mono text-sm font-bold text-[var(--accent-text)] md:text-base">
                      {step.number}
                    </span>
                  </div>

                  <div>
                    <h3 className="mb-1 font-display text-base text-[var(--text)] md:mb-3 md:text-xl">
                      {step.title}
                    </h3>
                    <p className="max-w-[320px] text-sm leading-relaxed text-[var(--text-muted)] md:mx-auto md:text-base">
                      {step.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
