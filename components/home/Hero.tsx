import Link from "next/link";
import { Block } from "@/components/home/Block";
import { personalInfo } from "@/lib/data";

export function Hero() {
  return (
    <section className="bp-hero">
      <div className="bp-shell bp-hero-grid">
        <div className="bp-hero-text">
          <h1 className="bp-display">{personalInfo.name}</h1>
          <p className="mt-6 max-w-[40ch] text-pretty text-[17px] leading-[1.5] lg:mt-8 lg:text-[21px]">
            {personalInfo.subtitle.split(/(ETSIT-UPM)/).map((part, i) =>
              i % 2 ? (
                <span key={i} className="whitespace-nowrap">
                  {part}
                </span>
              ) : (
                part
              ),
            )}
          </p>
          <div className="mt-7 flex items-center gap-7 lg:mt-10">
            <Link href="#projects" className="bp-button">
              See my work
            </Link>
            <Link href="#contact" className="bp-link">
              Get in touch
            </Link>
          </div>
          <p className="mt-6 max-w-[44ch] text-pretty text-[15px] leading-[1.5] lg:mt-9">{personalInfo.availability}</p>
        </div>
        <Block />
      </div>
    </section>
  );
}
