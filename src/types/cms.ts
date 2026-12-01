export interface SkillBar {
  id: string;
  label: string;
  percentage: number;
}

export interface SiteSettings {
  brandName: string;
  logoUrl: string;
  showBrandText: boolean;
  topBarText: string;
  whatsappNumber: string;
  whatsappMsgBookCall: string;
  whatsappMsgContactNow: string;
  whatsappMsgLetsTalk: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroImageUrl: string;
  heroBadgeTopLeftUrl: string;
  heroBadgeTopRightUrl: string;
  heroBadgeBottomLeftUrl: string;
  heroBadgeBottomRightUrl: string;
  showcaseHeading: string;
  aboutHeading: string;
  aboutTagline: string;
  aboutDescription: string;
  aboutImageUrl: string;
  skills: SkillBar[];
  servicesHeading: string;
  servicesSubheading: string;
  servicesCtaText: string;
  portfolioCategories: string[];
  teamHeading: string;
  teamSubheading: string;
  bottomCtaHeading: string;
  bottomCtaBullet1: string;
  bottomCtaBullet2: string;
  bottomCtaButtonText: string;
  bottomCtaImageUrl: string;
  contactPhone: string;
  contactEmail: string;
  newsletterDescription: string;
  facebookUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  copyrightText: string;
  trackingEnabled: boolean;
  metaPixelId: string;
  metaCapiToken: string;
  metaTestEventCode: string;
  metaWhatsappEvent: "Lead" | "Contact";
  gtmId: string;
  ga4MeasurementId: string;
  websitesEnabled: boolean;
  websitesHeading: string;
  websitesSubheading: string;
  websitesPosition: "before_services" | "before_portfolio" | "after_portfolio";
}

export interface WebsiteShowcaseItem {
  id: number;
  title: string;
  category: string;
  description: string;
  thumbnailUrl: string;
  liveUrl: string;
  buttonText: string;
  openMode: "modal" | "new_tab";
  sortOrder: number;
}

export interface CapiEventLog {
  id: number;
  eventName: string;
  eventId: string;
  status: "sent" | "failed";
  httpStatus: number;
  detail: string;
  createdAt: string;
}

export interface ShowcaseSlide {
  id: number;
  title: string;
  imageUrl: string;
  sortOrder: number;
}

export interface ServiceItem {
  id: number;
  title: string;
  description: string;
  iconName: string;
  iconImageUrl: string;
  sortOrder: number;
}

export interface StatItem {
  id: number;
  value: string;
  label: string;
  theme: "cream" | "blue" | "pink" | "lavender";
  iconName: string;
  sortOrder: number;
}

export interface PortfolioItem {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  sortOrder: number;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  imageUrl: string;
  sortOrder: number;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  createdAt: string;
}

export interface MediaAsset {
  id: number;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  createdAt: string;
}

export interface ClickSummary {
  sourceButton: string;
  count: number;
}

export interface LandingPageData {
  settings: SiteSettings;
  slides: ShowcaseSlide[];
  services: ServiceItem[];
  stats: StatItem[];
  portfolio: PortfolioItem[];
  websites: WebsiteShowcaseItem[];
  team: TeamMember[];
}
