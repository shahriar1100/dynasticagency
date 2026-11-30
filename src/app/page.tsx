import { LandingPageView } from "@/components/landing/LandingPageView";
import { getLandingPageData } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getLandingPageData();
  return <LandingPageView data={data} />;
}
