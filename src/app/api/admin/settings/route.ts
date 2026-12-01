import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { badRequest, requireAdmin } from "@/lib/api-helpers";
import { getSiteSettings, updateSiteSettings } from "@/lib/db";

const safeHttpUrl = z
  .string()
  .max(500)
  .refine(
    (val) => val === "" || /^https?:\/\//i.test(val.trim()),
    "URL must start with http:// or https://"
  );

const skillSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(80),
  percentage: z.number().int().min(0).max(100),
});

const settingsPatchSchema = z
  .object({
    brandName: z.string().min(1).max(80),
    logoUrl: z.string().max(500),
    showBrandText: z.boolean(),
    topBarText: z.string().max(160),
    whatsappNumber: z.string().min(5).max(30),
    whatsappMsgBookCall: z.string().min(1).max(500),
    whatsappMsgContactNow: z.string().min(1).max(500),
    whatsappMsgLetsTalk: z.string().min(1).max(500),
    heroTitle: z.string().min(1).max(200),
    heroSubtitle: z.string().max(200),
    heroCtaText: z.string().min(1).max(60),
    heroImageUrl: z.string().max(500),
    heroBadgeTopLeftUrl: z.string().max(500),
    heroBadgeTopRightUrl: z.string().max(500),
    heroBadgeBottomLeftUrl: z.string().max(500),
    heroBadgeBottomRightUrl: z.string().max(500),
    showcaseHeading: z.string().min(1).max(240),
    aboutHeading: z.string().min(1).max(200),
    aboutTagline: z.string().max(200),
    aboutDescription: z.string().max(1000),
    aboutImageUrl: z.string().max(500),
    skills: z.array(skillSchema).max(10),
    servicesHeading: z.string().min(1).max(160),
    servicesSubheading: z.string().max(200),
    servicesCtaText: z.string().min(1).max(60),
    portfolioCategories: z.array(z.string().min(1).max(60)).min(1).max(12),
    teamHeading: z.string().min(1).max(160),
    teamSubheading: z.string().max(200),
    bottomCtaHeading: z.string().min(1).max(240),
    bottomCtaBullet1: z.string().max(160),
    bottomCtaBullet2: z.string().max(160),
    bottomCtaButtonText: z.string().min(1).max(60),
    bottomCtaImageUrl: z.string().max(500),
    contactPhone: z.string().max(60),
    contactEmail: z.string().max(120),
    newsletterDescription: z.string().max(400),
    facebookUrl: safeHttpUrl,
    linkedinUrl: safeHttpUrl,
    instagramUrl: safeHttpUrl,
    copyrightText: z.string().max(200),
    trackingEnabled: z.boolean(),
    metaPixelId: z.string().max(64),
    metaCapiToken: z.string().max(500),
    metaTestEventCode: z.string().max(64),
    metaWhatsappEvent: z.enum(["Lead", "Contact"]),
    gtmId: z.string().max(64),
    ga4MeasurementId: z.string().max(64),
    websitesEnabled: z.boolean(),
    websitesHeading: z.string().min(1).max(160),
    websitesSubheading: z.string().max(240),
    websitesPosition: z.enum(["before_services", "before_portfolio", "after_portfolio"]),
  })
  .partial();

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ settings: await getSiteSettings() });
}

export async function PUT(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = settingsPatchSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message || "Invalid settings payload.");
    }

    const updated = await updateSiteSettings(parsed.data);
    revalidatePath("/");
    return NextResponse.json({ settings: updated });
  } catch {
    return badRequest("Invalid JSON payload.");
  }
}
