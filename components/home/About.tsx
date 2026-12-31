import { personalInfo } from "@/lib/data";
import { Eyebrow } from "@/components/ui/Eyebrow";

const facts: [string, string][] = [
  ["Based in", personalInfo.location],
  ["English", "C1, IELTS 7.0"],
  ["Tennis", "11 years, 5 competing"],
  ["Strength training", "6 years"],
];

export function About() {
  return (
    // The hero's colour fades out over the top padding, so keep at least pt-20 / sm:pt-28.
    <section id="about" className="scroll-mt-12 bg-paper pb-24 pt-20 sm:pb-36 sm:pt-28">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-5 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div>
          <Eyebrow index="01">About</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold tracking-display text-ink sm:text-[56px] sm:leading-[1.07]">
            About me.
          </h2>
        </div>
        <div>
          <div className="max-w-[62ch] space-y-5 text-lg leading-relaxed text-ink [text-wrap:pretty] md:text-xl md:leading-relaxed">
            {personalInfo.bio.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[15px] text-muted">{k}</dt>
                <dd className="mt-1 text-balance text-[17px] font-medium leading-snug text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
