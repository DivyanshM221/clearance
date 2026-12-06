import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GuideView } from "@/components/GuideView";
import { Footer } from "@/components/Footer";
import { getGuide } from "@/lib/store";
import { library } from "@/data/guides";

export const instant = false;

export function generateStaticParams() {
  return library.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const g = await getGuide((await params).slug);
  return g ? { title: `${g.appName} OAuth approval guide`, description: g.headline } : {};
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const g = await getGuide((await params).slug);
  if (!g) notFound();
  return (
    <main className="flex-1">
      <GuideView guide={g} />
      <Footer />
    </main>
  );
}
