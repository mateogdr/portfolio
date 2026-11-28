import { personalInfo } from "@/lib/data";
import { cn } from "@/lib/utils";

/** Terminal window printing the profile as JSON. Purely presentational. */
export function ProfileTerminal({ className }: { className?: string }) {
  const rows: [string, string][] = [
    ["name", `"${personalInfo.name}"`],
    ["role", `"${personalInfo.title}"`],
    ["school", `"ETSIT-UPM · 3rd year"`],
    ["location", `"${personalInfo.location}"`],
    ["stack", `["Python", "SQL", "pandas", "scikit-learn"]`],
    ["focus", `["data platforms", "ML", "quant finance"]`],
    ["open_to", `"internships & junior roles"`],
  ];

  const prompt = (
    <>
      <span className="text-signal">mateo@upm</span>
      <span className="text-smoke">:</span>
      <span className="text-ash">~</span>
      <span className="text-smoke">$ </span>
    </>
  );

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-line bg-ink",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="ml-3 font-mono text-[11px] text-mist">profile.json — zsh</span>
      </div>
      <div className="flex-1 p-4 font-mono text-[12px] leading-[1.75] sm:p-5 sm:text-[12.5px]">
        <p className="text-mist">
          {prompt}
          <span className="text-bone">cat profile.json</span>
        </p>
        <p className="text-ash">{"{"}</p>
        {rows.map(([k, v], i) => (
          <p key={k} className="break-words pl-4">
            <span className="text-mist">&quot;{k}&quot;</span>
            <span className="text-smoke">: </span>
            <span className={k === "open_to" ? "text-signal-soft" : "text-bone"}>{v}</span>
            {i < rows.length - 1 && <span className="text-smoke">,</span>}
          </p>
        ))}
        <p className="text-ash">{"}"}</p>
        <p className="mt-1 text-mist">
          {prompt}
          <span className="inline-block h-[14px] w-[7px] translate-y-[2px] animate-blink bg-signal" />
        </p>
      </div>
    </div>
  );
}
