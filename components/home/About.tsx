import { personalInfo } from "@/lib/data";
import { FadeIn } from "@/components/animations/FadeIn";
import { Eyebrow } from "@/components/ui/Eyebrow";

const values = ["Tennis · 11 yrs", "Strength · 6 yrs"];

export function About() {
  const [first, ...rest] = personalInfo.bio;

  return (
    <section id="about" className="scroll-mt-12 bg-paper pb-24 pt-20 sm:pb-36 sm:pt-28">
      <div className="mx-auto max-w-[980px] px-5">
        <FadeIn>
          <Eyebrow index="02">About</Eyebrow>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-display text-ink sm:text-[56px] sm:leading-[1.07]">
            From raw data to working models.
          </h2>
        </FadeIn>

        <div className="mt-14 sm:mt-20">
          <p className="text-[28px] font-semibold leading-[1.2] tracking-display text-ink sm:text-[40px]">{first}</p>
        </div>

        <div className="mt-14 grid gap-8 sm:mt-20 md:grid-cols-2 md:gap-12">
          {rest.map((p, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <p className="text-[17px] leading-relaxed text-muted">{p}</p>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.1}>
          <div className="mt-12 flex flex-wrap gap-2">
            {values.map((v) => (
              <span key={v} className="rounded-full border border-line px-4 py-2 text-[15px] text-ink">
                {v}
              </span>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
