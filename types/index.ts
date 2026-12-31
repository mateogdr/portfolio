export interface Project {
  id: string;
  /** Hide this project once another project with this id exists. */
  retiredBy?: string;
  title: string;
  tagline: string;
  description: string;
  problem: string;
  /** Short version of the problem and the results for the home page, taken from the full texts. */
  summary: { problem: string; results: string; limitation?: string };
  /** Shown on the project page under "What I did". */
  details?: string[];
  /** Shown on the project page under "Results", after "What I did". */
  results?: string[];
  /** e.g. "Personal project" or the organiser of a hackathon. */
  context?: string;
  period?: string;
  stack: string[];
  /** Meta description when the overview's first sentence is too long (~160 chars max). */
  metaDescription?: string;
  /** SEO keywords for this project's page. */
  keywords?: string[];
  /** Cover photo. Without one, the card shows `highlight` on a plain cover. */
  image?: string;
  /** "logo" shows the image whole, centred on white, instead of filling the cover. */
  imageFit?: "cover" | "logo";
  /** Background behind a logo: white (default) or dark, for logos with white parts. */
  logoBackground?: "light" | "dark";
  highlight?: { value: string; label: string };
  featured: boolean;
  liveUrl?: string;
  githubUrl?: string;
  metrics?: string[];
  status: "live" | "completed" | "building" | "archived";
}

export interface TimelineItem {
  id: string;
  type: "work" | "education" | "achievement" | "course";
  title: string;
  organization: string;
  location?: string;
  period: string;
  current?: boolean;
  description: string;
  technologies?: string[];
}

export interface Skill {
  name: string;
  category: "language" | "database" | "data" | "backend";
}

export interface SocialLink {
  label: string;
  url: string;
  icon: string;
}
