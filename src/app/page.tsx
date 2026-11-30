import { unstable_noStore as noStore } from "next/cache";
import { LandingPageView } from "@/components/landing/LandingPageView";
import { getPublicLandingPageData } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  noStore();
  const data = await getPublicLandingPageData();
  return <LandingPageView data={data} />;
}
