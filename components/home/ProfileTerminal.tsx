import { personalInfo } from "@/lib/data";
import { cn } from "@/lib/utils";

/** macOS-style terminal window printing the profile as JSON. Presentational. */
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
      <span className="text-[#64d2ff]">mateo@upm</span>
      <span className="text-white/50">:~$ </span>
    </>
  );

  return (
    <div className={cn("overflow-hidden rounded-2xl bg-[#1c1c1e] text-left", className)}>
      <div className="relative flex items-center gap-2 border-b border-white/10 bg-[#2c2c2e] px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="absolute inset-x-0 text-center font-mono text-xs text-white/50">profile.json — zsh</span>
      </div>
      <div className="p-5 font-mono text-[12.5px] leading-[1.8] text-white/90 sm:p-7 sm:text-sm">
        <p>
          {prompt}
          cat profile.json
        </p>
        <p className="text-white/60">{"{"}</p>
        {rows.map(([k, v], i) => (
          <p key={k} className="break-words pl-5">
            <span className="text-[#ff9f0a]">&quot;{k}&quot;</span>
            <span className="text-white/50">: </span>
            <span className={k === "open_to" ? "text-[#30d158]" : "text-white"}>{v}</span>
            {i < rows.length - 1 && <span className="text-white/50">,</span>}
          </p>
        ))}
        <p className="text-white/60">{"}"}</p>
        <p className="mt-1">
          {prompt}
          <span className="inline-block h-[15px] w-[8px] translate-y-[3px] animate-blink bg-white/80" />
        </p>
      </div>
    </div>
  );
}
