import type { StoredGuide } from "@/lib/schema";
import github from "./github.json";
import slack from "./slack.json";
import google from "./google.json";
import microsoft from "./microsoft.json";
import hubspot from "./hubspot.json";
import spotify from "./spotify.json";

/** Hand-verified library, ordered from easiest to hardest. */
export const library = [github, slack, hubspot, microsoft, google, spotify] as unknown as StoredGuide[];
