import { Tools } from "@/components/home/Tools";
import { personalInfo } from "@/lib/data";

const facts: [string, string][] = [
  ["Based in", personalInfo.location],
  ["English", "C1, IELTS 7.0"],
  ["Tennis", "11 years, 5 competing"],
  ["Strength training", "6 years"],
];

export function About() {
  const [first, ...rest] = personalInfo.bio;
  return (
    <section id="about" className="bp-about">
      <div className="bp-shell">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
          <h2 className="bp-heading">About me</h2>
          <div>
            <p className="max-w-[56ch] text-pretty text-[21px] leading-[1.5] text-silk lg:text-2xl lg:leading-[1.5]">{first}</p>
            <div className="mt-7 max-w-[66ch] space-y-5 text-pretty text-[17px] leading-[1.65]">
              {rest.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-7 md:grid-cols-4">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[15px]">{k}</dt>
                  <dd className="mt-1 text-[17px] leading-snug text-silk [text-wrap:balance]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <Tools />
      </div>
    </section>
  );
}
