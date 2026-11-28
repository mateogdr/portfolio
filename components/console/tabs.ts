import { FolderGit2, GraduationCap, LayoutDashboard, Mail, User } from "lucide-react";

export const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "about", label: "About", icon: User },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "background", label: "Education", icon: GraduationCap },
  { id: "contact", label: "Contact", icon: Mail },
] as const;

export type TabId = (typeof tabs)[number]["id"];

/** Hashes used by the old one-page layout still open the right tab. */
const aliases: Record<string, TabId> = { experience: "background", education: "background" };

export function tabFromHash(hash: string): TabId | null {
  const key = hash.replace(/^#/, "");
  if (tabs.some((t) => t.id === key)) return key as TabId;
  return aliases[key] ?? null;
}
