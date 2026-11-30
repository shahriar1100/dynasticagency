import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { addCapiEventLog, getSiteSettings } from "@/lib/db";

export type MetaEventName = "PageView" | "Lead" | "Contact" | "Subscribe" | "ViewContent";

interface SendMetaCapiParams {
  eventName: MetaEventName;
  eventId: string;
  eventSourceUrl?: string;
  contentName?: string;
  contentCategory?: string;
  email?: string;
  fbclid?: string;
}

function sha256Lower(value: string): string {
  return crypto
    .createHash("sha256")
    .update(value.trim().toLowerCase())
    .digest("hex");
}

export async function sendMetaCapiEvent(params: SendMetaCapiParams): Promise<{
  sent: boolean;
  skipped?: boolean;
  httpStatus?: number;
  detail: string;
}> {
  const settings = await getSiteSettings();
  const pixelId = settings.metaPixelId.trim();
  const accessToken = settings.metaCapiToken.trim();

  if (!settings.trackingEnabled || !pixelId || !accessToken) {
    return {
      sent: false,
      skipped: true,
      detail: "Tracking disabled or Pixel ID / CAPI Access Token not configured.",
    };
  }

  const hdrs = await headers();
  const cookieStore = await cookies();

  const forwardedFor = hdrs.get("x-forwarded-for") || hdrs.get("x-real-ip") || "";
  const clientIp = forwardedFor.split(",")[0]?.trim() || undefined;
  const userAgent = hdrs.get("user-agent") || undefined;
  const fbp = cookieStore.get("_fbp")?.value || undefined;
  const fbcCookie = cookieStore.get("_fbc")?.value;
  const fbc =
    fbcCookie ||
    (params.fbclid ? `fb.1.${Date.now()}.${params.fbclid}` : undefined);

  const userData: Record<string, unknown> = {};
  if (clientIp) userData.client_ip_address = clientIp;
  if (userAgent) userData.client_user_agent = userAgent;
  if (fbp) userData.fbp = fbp;
  if (fbc) userData.fbc = fbc;
  if (params.email) userData.em = [sha256Lower(params.email)];

  const customData: Record<string, string> = {};
  if (params.contentName) customData.content_name = params.contentName;
  if (params.contentCategory) customData.content_category = params.contentCategory;

  const eventPayload: Record<string, unknown> = {
    event_name: params.eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: params.eventId,
    action_source: "website",
    user_data: userData,
  };

  const sourceUrl = params.eventSourceUrl || hdrs.get("referer") || undefined;
  if (sourceUrl) eventPayload.event_source_url = sourceUrl;
  if (Object.keys(customData).length > 0) eventPayload.custom_data = customData;

  const body: Record<string, unknown> = { data: [eventPayload] };
  const testCode = settings.metaTestEventCode.trim();
  if (testCode) {
    body.test_event_code = testCode;
  }

  try {
    const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(
      pixelId
    )}/events?access_token=${encodeURIComponent(accessToken)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const text = await res.text();
    const ok = res.ok;

    await addCapiEventLog({
      eventName: params.eventName,
      eventId: params.eventId,
      status: ok ? "sent" : "failed",
      httpStatus: res.status,
      detail: text.slice(0, 400),
    });

    return {
      sent: ok,
      httpStatus: res.status,
      detail: text.slice(0, 400),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Network error";
    await addCapiEventLog({
      eventName: params.eventName,
      eventId: params.eventId,
      status: "failed",
      httpStatus: 0,
      detail: msg.slice(0, 400),
    });
    return { sent: false, httpStatus: 0, detail: msg };
  }
}
