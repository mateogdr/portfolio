export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  problem: string;
  /** Shown on the project page under "What I did", or "What's working so far" while in progress. */
  details?: string[];
  /** Shown on the project page under "Results", after "What I did". */
  results?: string[];
  /** Shown under "What's next" while the project is in progress. */
  upcoming?: string[];
  /** e.g. "Personal project" or the organiser of a hackathon. */
  context?: string;
  /** While in progress, the project page adds "– present". */
  period?: string;
  stack: string[];
  /** Tools on the home card, when they differ in order or number from `stack`. */
  cardStack?: string[];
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
  status: "live" | "completed" | "in-progress" | "archived";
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
