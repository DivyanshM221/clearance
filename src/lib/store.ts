import { Redis } from "@upstash/redis";
import { promises as fs } from "node:fs";
import path from "node:path";
import { StoredGuide } from "@/lib/schema";
import { library } from "@/data/guides";

/**
 * Generated guides persist to Upstash Redis when configured (Vercel KV / Upstash env vars),
 * otherwise to .data/generated/*.json locally, falling back to memory.
 */
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
const mem = new Map<string, StoredGuide>();
const dir = path.join(process.cwd(), ".data", "generated");

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\.(com|io|ai|dev|app|co|org|net)(\/.*)?$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export async function saveGuide(g: StoredGuide) {
  mem.set(g.slug, g);
  if (redis) {
    await redis.set(`guide:${g.slug}`, JSON.stringify(g));
    await redis.lpush("guides:recent", g.slug);
    await redis.ltrim("guides:recent", 0, 49);
    return;
  }
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, `${g.slug}.json`), JSON.stringify(g, null, 2));
  } catch {
    /* read-only FS (serverless without Redis): memory only */
  }
}

export async function getGuide(slug: string): Promise<StoredGuide | null> {
  const lib = library.find((g) => g.slug === slug);
  if (lib) return lib;
  if (mem.has(slug)) return mem.get(slug)!;
  try {
    if (redis) {
      const raw = await redis.get<string | object>(`guide:${slug}`);
      if (raw) return StoredGuide.parse(typeof raw === "string" ? JSON.parse(raw) : raw);
    } else {
      const raw = await fs.readFile(path.join(dir, `${slug}.json`), "utf8");
      return StoredGuide.parse(JSON.parse(raw));
    }
  } catch {
    /* not found */
  }
  return null;
}

export async function listGenerated(): Promise<StoredGuide[]> {
  const out = new Map<string, StoredGuide>(mem);
  try {
    if (redis) {
      const slugs = [...new Set(await redis.lrange<string>("guides:recent", 0, 23))];
      for (const s of slugs) if (!out.has(s)) {
        const g = await getGuide(s);
        if (g) out.set(s, g);
      }
    } else {
      for (const f of await fs.readdir(dir)) {
        const s = f.replace(/\.json$/, "");
        if (!out.has(s)) {
          const g = await getGuide(s);
          if (g) out.set(s, g);
        }
      }
    }
  } catch {
    /* none yet */
  }
  return [...out.values()].filter((g) => !library.some((l) => l.slug === g.slug));
}

/** Match a free-text query (name or URL) to an existing guide. */
export function matchLibrary(q: string): StoredGuide | undefined {
  const s = slugify(q);
  if (!s) return undefined;
  return library.find(
    (g) =>
      g.slug === s ||
      slugify(g.appName).startsWith(s) ||
      slugify(g.provider) === s ||
      slugify(g.website) === s ||
      g.useCases.some((u) => slugify(u.label) === s),
  );
}
