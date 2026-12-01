import type {
  PortfolioItem,
  ServiceItem,
  ShowcaseSlide,
  SiteSettings,
  StatItem,
  TeamMember,
  WebsiteShowcaseItem,
} from "@/types/cms";

export const DEFAULT_SETTINGS: SiteSettings = {
  brandName: "DYNASTIC",
  logoUrl: "/seed/logo.svg",
  showBrandText: false,
  topBarText: "Let's Grow Your Business Together",
  whatsappNumber: "8801700000000",
  whatsappMsgBookCall:
    "Hi! I visited your website and would like to book a 1:1 performance marketing call.",
  whatsappMsgContactNow:
    "Hi! I want to learn more about your performance marketing services.",
  whatsappMsgLetsTalk:
    "Hi! I'm ready to scale with your performance marketing solutions. Let's talk!",
  heroTitle: "Award-Winning Performance Marketing Agency",
  heroSubtitle: "Result-Driven Agency.",
  heroCtaText: "Book a 1:1 Call",
  heroImageUrl: "/seed/hero-person.svg",
  heroBadgeTopLeftUrl: "",
  heroBadgeTopRightUrl: "",
  heroBadgeBottomLeftUrl: "",
  heroBadgeBottomRightUrl: "",
  showcaseHeading:
    "Specialized Marketing Services For Online Coaches, Small Businesses, Influencers, And Authors",
  aboutHeading: "Launch Highly Effective 360° Social Media Campaigns",
  aboutTagline: "We are a full-service performance marketing agency.",
  aboutDescription:
    "Helping ambitious brands, creators, and online businesses scale predictably with data-backed paid ads, organic YouTube growth, high-converting websites, and conversion tracking.",
  aboutImageUrl: "/seed/about-person.svg",
  skills: [
    { id: "skill-1", label: "Digital Marketing", percentage: 99 },
    { id: "skill-2", label: "Website Design", percentage: 89 },
    { id: "skill-3", label: "Business Consulting", percentage: 85 },
  ],
  servicesHeading: "Services We Provide",
  servicesSubheading: "Best Performance Marketing Agency",
  servicesCtaText: "Contact Now",
  portfolioCategories: ["Digital Marketing", "YouTube SEO"],
  teamHeading: "Meet The Team Members",
  teamSubheading: "Our Award-Winning Performance Marketing Experts",
  bottomCtaHeading:
    "Ready To Get Our Professional Performance Marketing Solutions ?",
  bottomCtaBullet1: "5 Years Of Experience With Results Strategy",
  bottomCtaBullet2: "No Risk, No Long-Term Contract",
  bottomCtaButtonText: "Let's Talk",
  bottomCtaImageUrl: "/seed/cta-illustration.svg",
  contactPhone: "+880 1700-000000",
  contactEmail: "hello@dynastic.agency",
  newsletterDescription:
    "Subscribe to our newsletter for performance marketing tips and growth case studies.",
  facebookUrl: "https://facebook.com",
  linkedinUrl: "https://linkedin.com",
  instagramUrl: "https://instagram.com",
  copyrightText: "Copyright © 2026 Dynastic Agency. All Rights Reserved.",
  trackingEnabled: true,
  metaPixelId: "",
  metaCapiToken: "",
  metaTestEventCode: "",
  metaWhatsappEvent: "Lead",
  gtmId: "",
  ga4MeasurementId: "",
  websitesEnabled: true,
  websitesHeading: "Websites We've Built",
  websitesSubheading:
    "Explore our custom-designed, high-converting websites and click Live Preview to test them in action.",
  websitesPosition: "before_portfolio",
};

export const DEFAULT_SLIDES: Omit<ShowcaseSlide, "id">[] = [
  {
    title: "$120+ Facebook Ads Project",
    imageUrl: "/seed/slide-fb.svg",
    sortOrder: 1,
  },
  {
    title: "$140+ YouTube Ads Project",
    imageUrl: "/seed/slide-yt.svg",
    sortOrder: 2,
  },
  {
    title: "$130+ Google Ads Project",
    imageUrl: "/seed/slide-google.svg",
    sortOrder: 3,
  },
  {
    title: "$250+ Multi-Channel Funnel",
    imageUrl: "/seed/slide-fb.svg",
    sortOrder: 4,
  },
];

export const DEFAULT_SERVICES: Omit<ServiceItem, "id">[] = [
  {
    title: "Facebook Marketing",
    description:
      "Full-funnel Meta Ads campaigns engineered for maximum ROAS and qualified leads.",
    iconName: "meta",
    iconImageUrl: "",
    sortOrder: 1,
  },
  {
    title: "Google Marketing",
    description:
      "High-intent Search, Display, and YouTube campaigns that capture ready-to-buy traffic.",
    iconName: "google",
    iconImageUrl: "",
    sortOrder: 2,
  },
  {
    title: "Website Design",
    description:
      "Fast, modern, conversion-focused landing pages and business websites built to convert.",
    iconName: "globe",
    iconImageUrl: "",
    sortOrder: 3,
  },
  {
    title: "YT SEO & Optimization",
    description:
      "Rank your YouTube videos higher, boost CTR, and drive consistent organic views.",
    iconName: "youtube",
    iconImageUrl: "",
    sortOrder: 4,
  },
  {
    title: "Podcast Promotion",
    description:
      "Targeted multi-platform audience growth strategies for podcasters and creators.",
    iconName: "megaphone",
    iconImageUrl: "",
    sortOrder: 5,
  },
  {
    title: "Conversion Tracking",
    description:
      "Server-side CAPI, GA4, and GTM tracking setup so every ad dollar is measured accurately.",
    iconName: "tracking",
    iconImageUrl: "",
    sortOrder: 6,
  },
  {
    title: "Strategic Planning",
    description:
      "Custom 90-day acquisition roadmaps tailored to your margins and growth targets.",
    iconName: "lightbulb",
    iconImageUrl: "",
    sortOrder: 7,
  },
];

export const DEFAULT_STATS: Omit<StatItem, "id">[] = [
  {
    value: "156+",
    label: "Active Clients",
    theme: "cream",
    iconName: "users",
    sortOrder: 1,
  },
  {
    value: "800+",
    label: "Projects Done",
    theme: "blue",
    iconName: "briefcase",
    sortOrder: 2,
  },
  {
    value: "6+",
    label: "Years of Experience",
    theme: "pink",
    iconName: "award",
    sortOrder: 3,
  },
  {
    value: "5",
    label: "Awards Gained",
    theme: "lavender",
    iconName: "trophy",
    sortOrder: 4,
  },
];

export const DEFAULT_PORTFOLIO: Omit<PortfolioItem, "id">[] = [
  {
    title: "E-Commerce ROAS 4.8x Campaign",
    category: "Digital Marketing",
    imageUrl: "/seed/portfolio-1.svg",
    sortOrder: 1,
  },
  {
    title: "YouTube Channel 1.2M+ Organic Views",
    category: "YouTube SEO",
    imageUrl: "/seed/portfolio-2.svg",
    sortOrder: 2,
  },
  {
    title: "Google Ads Lead Gen Analytics",
    category: "Digital Marketing",
    imageUrl: "/seed/portfolio-3.svg",
    sortOrder: 3,
  },
  {
    title: "Creator SEO & Watch Time Growth",
    category: "YouTube SEO",
    imageUrl: "/seed/portfolio-4.svg",
    sortOrder: 4,
  },
  {
    title: "Facebook Ads Funnel Scaling",
    category: "Digital Marketing",
    imageUrl: "/seed/portfolio-5.svg",
    sortOrder: 5,
  },
  {
    title: "Video Ranking #1 Keyword Proof",
    category: "YouTube SEO",
    imageUrl: "/seed/portfolio-6.svg",
    sortOrder: 6,
  },
  {
    title: "Coaching Funnel Conversion Lift",
    category: "Digital Marketing",
    imageUrl: "/seed/portfolio-7.svg",
    sortOrder: 7,
  },
  {
    title: "YouTube Revenue & CTR Dashboard",
    category: "YouTube SEO",
    imageUrl: "/seed/portfolio-8.svg",
    sortOrder: 8,
  },
];

export const DEFAULT_TEAM: Omit<TeamMember, "id">[] = [
  {
    name: "SANJIBOR RAHMAN",
    role: "Lead Performance Marketer",
    imageUrl: "/seed/team-1.svg",
    sortOrder: 1,
  },
  {
    name: "ASHIKUR RAHMAN",
    role: "YouTube SEO & Ads Strategist",
    imageUrl: "/seed/team-2.svg",
    sortOrder: 2,
  },
];

export const DEFAULT_WEBSITES: Omit<WebsiteShowcaseItem, "id">[] = [
  {
    title: "Apex Coaching Funnel",
    category: "Coaching & Lead Gen",
    description:
      "High-converting Next.js landing page with instant booking and automated Meta CAPI tracking.",
    thumbnailUrl: "/seed/website-1.svg",
    liveUrl: "https://example.com",
    buttonText: "Live Preview",
    openMode: "modal",
    sortOrder: 1,
  },
  {
    title: "LuxeSkin E-Commerce",
    category: "E-Commerce Store",
    description:
      "Fast mobile-first online store engineered for paid social traffic and 4.2% checkout conversion.",
    thumbnailUrl: "/seed/website-2.svg",
    liveUrl: "https://example.com",
    buttonText: "Live Preview",
    openMode: "modal",
    sortOrder: 2,
  },
  {
    title: "ScaleUp SaaS Platform",
    category: "SaaS & Web App",
    description:
      "Modern product showcase with interactive pricing, analytics dashboard preview, and lead capture.",
    thumbnailUrl: "/seed/website-3.svg",
    liveUrl: "https://example.com",
    buttonText: "Live Preview",
    openMode: "modal",
    sortOrder: 3,
  },
];
