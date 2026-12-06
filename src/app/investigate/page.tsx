import type { Metadata } from "next";
import { Investigator } from "@/components/Investigator";
import { libraryIndex } from "@/lib/library-index";

export const metadata: Metadata = { title: "Investigate an app" };
export const instant = false;

export default async function InvestigatePage({ searchParams }: PageProps<"/investigate">) {
  const sp = await searchParams;
  const app = typeof sp.app === "string" ? sp.app : "";
  return <Investigator initialApp={app} index={libraryIndex} />;
}
