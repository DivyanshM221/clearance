import { library } from "@/data/guides";
import type { LibraryIndex } from "@/components/SearchCapsule";

const ALIASES: Record<string, string[]> = {
  google: ["gmail", "google calendar", "google drive", "google sheets", "google workspace", "google"],
  microsoft: ["outlook", "onedrive", "microsoft teams", "teams", "microsoft graph", "office 365", "m365", "microsoft"],
  slack: ["slack"],
  github: ["github"],
  hubspot: ["hubspot"],
  spotify: ["spotify"],
};

export const libraryIndex: LibraryIndex = library.map((g) => ({
  slug: g.slug,
  names: [g.slug, g.appName, g.provider, g.website, ...(ALIASES[g.slug] ?? [])],
}));
