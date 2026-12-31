import { Tools } from "@/components/home/Tools";
import { personalInfo } from "@/lib/data";

const facts: [string, string][] = [
  ["Based in", personalInfo.location],
  ["English", "C1, IELTS 7.0"],
  ["Tennis", "11 years, 5 competing"],
  ["Strength training", "6 years"],
];

export function About() {
  return (
    <section id="about" className="shell pt-28 md:pt-40">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <h2 className="h-section">About me</h2>
        <div>
          <div className="max-w-[62ch] space-y-5 text-pretty text-lg leading-relaxed text-ink md:text-xl md:leading-relaxed">
            {personalInfo.bio.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[15px] text-muted">{k}</dt>
                <dd className="mt-1 text-[17px] font-medium leading-snug tracking-snug text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <Tools />
    </section>
  );
}
