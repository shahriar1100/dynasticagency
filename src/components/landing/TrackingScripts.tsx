"use client";

import { useRef } from "react";
import Script from "next/script";
import { generateEventId, sendCapiBeacon } from "@/lib/client-tracking";

interface TrackingScriptsProps {
  trackingEnabled: boolean;
  metaPixelId: string;
  gtmId: string;
  ga4MeasurementId: string;
}

export function TrackingScripts({
  trackingEnabled,
  metaPixelId,
  gtmId,
  ga4MeasurementId,
}: TrackingScriptsProps) {
  const pageViewFired = useRef(false);
  const pixelId = metaPixelId.trim();
  const cleanGtm = gtmId.trim();
  const cleanGa4 = ga4MeasurementId.trim();

  function firePageViewOnce() {
    if (!trackingEnabled || !pixelId || pageViewFired.current) return;
    pageViewFired.current = true;

    const eventId = generateEventId();
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
      window.fbq("track", "PageView", {}, { eventID: eventId });
    }
    sendCapiBeacon({
      eventName: "PageView",
      eventId,
      contentName: "Landing Page",
    });
  }

  if (!trackingEnabled) return null;

  return (
    <>
      {pixelId && (
        <Script
          id="meta-pixel-init"
          strategy="afterInteractive"
          onReady={firePageViewOnce}
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', ${JSON.stringify(pixelId)});
            `,
          }}
        />
      )}

      {cleanGa4 && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cleanGa4)}`}
            strategy="afterInteractive"
          />
          <Script
            id="ga4-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', ${JSON.stringify(cleanGa4)});
              `,
            }}
          />
        </>
      )}

      {cleanGtm && (
        <Script
          id="gtm-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer',${JSON.stringify(cleanGtm)});
            `,
          }}
        />
      )}
    </>
  );
}
