"use client";

import { useEffect, useState } from "react";
import { ArrowUp, CheckCircle2, Facebook, Instagram, Linkedin, Mail, Menu, Phone, ShieldCheck, X } from "lucide-react";
import type { LandingPageData } from "@/types/cms";
import { NewsletterForm } from "./NewsletterForm";
import { PortfolioGallery } from "./PortfolioGallery";
import { ServiceIcon } from "./ServiceIcon";
import { ShowcaseCarousel } from "./ShowcaseCarousel";
import { StatsSection } from "./StatsSection";
import { TrackingScripts } from "./TrackingScripts";
import { WebsiteShowcase } from "./WebsiteShowcase";
import { WhatsAppButton } from "./WhatsAppButton";

interface LandingPageViewProps {
  data: LandingPageData;
}

export function LandingPageView({ data }: LandingPageViewProps) {
  const { settings, slides, services, stats, portfolio, websites, team } = data;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showWebsites = settings.websitesEnabled && websites.length > 0;
  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    ...(showWebsites ? [{ label: "Websites", href: "#websites" }] : []),
    { label: "Portfolio", href: "#portfolio" },
    { label: "Team", href: "#team" },
  ];

  const websitesSection = (
    <WebsiteShowcase
      enabled={settings.websitesEnabled}
      heading={settings.websitesHeading}
      subheading={settings.websitesSubheading}
      websites={websites}
      trackingEnabled={settings.trackingEnabled}
    />
  );

  return (
    <div id="home" className="min-h-screen overflow-x-clip bg-white text-[#0C1844]">
      <TrackingScripts
        trackingEnabled={settings.trackingEnabled}
        metaPixelId={settings.metaPixelId}
        gtmId={settings.gtmId}
        ga4MeasurementId={settings.ga4MeasurementId}
      />

      {/* 1. Top Announcement Bar */}
      {settings.topBarText && (
        <div className="bg-[#08174B] px-4 py-2.5 text-center text-xs font-medium tracking-wide text-blue-100 sm:text-sm">
          {settings.topBarText}
        </div>
      )}

      {/* 2. Sticky Navbar */}
      <div
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? "border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-md"
            : "bg-[#EDF3FF]/95 backdrop-blur-sm"
        }`}
      >
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a href="#home" className="flex items-center gap-2.5">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.brandName}
                decoding="async"
                fetchPriority="high"
                className="h-10 w-auto max-w-[180px] object-contain"
              />
            ) : null}
            {(!settings.logoUrl || settings.showBrandText) && (
              <span className="text-lg font-extrabold tracking-tight text-[#0C1844]">
                {settings.brandName}
              </span>
            )}
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-semibold text-slate-600 transition hover:text-[#1D63FF] lg:text-[15px]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden md:block">
            <WhatsAppButton
              phone={settings.whatsappNumber}
              message={settings.whatsappMsgBookCall}
              label="Book A Call"
              sourceButton="navbar_book_call"
              trackingEnabled={settings.trackingEnabled}
              metaEventName={settings.metaWhatsappEvent}
              className="rounded-md bg-[#1D63FF] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="rounded-md p-2 text-[#0C1844] hover:bg-white/60 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-blue-100 bg-white/95 px-4 py-4 backdrop-blur md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-slate-700 hover:text-[#1D63FF]"
                >
                  {link.label}
                </a>
              ))}
              <WhatsAppButton
                phone={settings.whatsappNumber}
                message={settings.whatsappMsgBookCall}
                label="Book A Call"
                sourceButton="mobile_book_call"
                trackingEnabled={settings.trackingEnabled}
                metaEventName={settings.metaWhatsappEvent}
                className="mt-2 rounded bg-[#1D63FF] px-4 py-2.5 text-xs font-bold text-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* Hero Section */}
      <header className="relative overflow-hidden bg-gradient-to-br from-[#EAF1FF] via-[#F4F7FF] to-[#E5EEFF]">
        {/* Soft Ambient Blobs */}
        <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-blue-300/25 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 top-24 h-72 w-72 rounded-full bg-amber-200/35 blur-3xl" />

        {/* Hero Grid */}
        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 pb-10 pt-6 sm:px-6 md:grid-cols-12 md:gap-10 md:pb-0 md:pt-10">
          <div className="text-center md:col-span-6 md:pb-16 md:text-left">
            <h1 className="text-[32px] font-extrabold leading-[1.14] tracking-tight text-[#0C1844] sm:text-5xl lg:text-[56px]">
              {settings.heroTitle}
            </h1>
            <p className="mt-4 text-base font-medium text-slate-600 sm:text-lg">
              {settings.heroSubtitle}
            </p>
            <div className="mt-6 flex justify-center sm:mt-7 md:justify-start">
              <WhatsAppButton
                phone={settings.whatsappNumber}
                message={settings.whatsappMsgBookCall}
                label={settings.heroCtaText}
                sourceButton="hero_book_1on1_call"
                trackingEnabled={settings.trackingEnabled}
                metaEventName={settings.metaWhatsappEvent}
                className="rounded-md bg-[#1D63FF] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700 sm:text-base"
              />
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-[420px] items-end justify-center md:col-span-6 md:max-w-none">
            {/* Decorative Color Circles Behind Hero Photo */}
            <div className="pointer-events-none absolute bottom-10 left-6 h-36 w-36 rounded-full bg-[#FACC15] opacity-90 sm:bottom-12 sm:left-12 sm:h-52 sm:w-52" />
            <div className="pointer-events-none absolute right-6 top-6 h-24 w-24 rounded-full bg-[#6D28D9] opacity-90 sm:right-8 sm:top-8 sm:h-36 sm:w-36" />

            {/* Floating Social Badges */}
            <div className="animate-float-slow absolute left-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-lg sm:left-20 sm:top-6 sm:h-11 sm:w-11">
              {settings.heroBadgeTopLeftUrl ? (
                <img src={settings.heroBadgeTopLeftUrl} alt="" className="h-6 w-6 object-contain sm:h-7 sm:w-7" />
              ) : (
                <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-extrabold text-white">
                  ▶
                </span>
              )}
            </div>

            <div className="animate-float-delayed absolute right-4 top-20 z-20 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-lg sm:right-12 sm:top-24 sm:h-12 sm:w-12">
              {settings.heroBadgeTopRightUrl ? (
                <img src={settings.heroBadgeTopRightUrl} alt="" className="h-7 w-7 object-contain sm:h-8 sm:w-8" />
              ) : (
                <Instagram className="h-5 w-5 sm:h-6 sm:w-6" />
              )}
            </div>

            <div className="animate-float-delayed absolute bottom-6 left-4 z-20 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#38BDF8] text-white shadow-lg sm:bottom-10 sm:left-14 sm:h-12 sm:w-12">
              {settings.heroBadgeBottomLeftUrl ? (
                <img src={settings.heroBadgeBottomLeftUrl} alt="" className="h-7 w-7 object-contain sm:h-8 sm:w-8" />
              ) : (
                <span className="text-base font-black sm:text-lg">𝕏</span>
              )}
            </div>

            <div className="animate-float-slow absolute bottom-6 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1877F2] text-white shadow-lg sm:bottom-8 sm:right-14 sm:h-12 sm:w-12">
              {settings.heroBadgeBottomRightUrl ? (
                <img src={settings.heroBadgeBottomRightUrl} alt="" className="h-7 w-7 object-contain sm:h-8 sm:w-8" />
              ) : (
                <Facebook className="h-5 w-5 sm:h-6 sm:w-6" />
              )}
            </div>

            {settings.heroImageUrl ? (
              <img
                src={settings.heroImageUrl}
                alt={settings.heroTitle}
                decoding="async"
                fetchPriority="high"
                className="relative z-10 max-h-[300px] w-auto object-contain drop-shadow-xl sm:max-h-[380px] lg:max-h-[430px]"
              />
            ) : null}
          </div>
        </div>
      </header>

      {/* 3. Specialized Services / Project Showcase Carousel */}
      <ShowcaseCarousel heading={settings.showcaseHeading} slides={slides} />

      {/* 4. About / 360° Social Media Campaigns Section */}
      <section id="about" className="scroll-mt-20 overflow-hidden bg-white py-12 md:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 md:grid-cols-12 md:gap-12">
          {/* Left Portrait + Floating 3D Geometric Shapes */}
          <div className="relative mx-auto flex w-full max-w-[340px] items-center justify-center md:col-span-5 md:max-w-none">
            <div className="pointer-events-none absolute h-56 w-56 rounded-full bg-rose-100/80 blur-2xl sm:h-64 sm:w-64" />

            {/* Decorative Geometric Accents */}
            <svg
              viewBox="0 0 60 60"
              className="animate-float-slow absolute left-2 top-2 h-10 w-10 text-blue-500 drop-shadow-md sm:left-4 sm:h-11 sm:w-11"
              fill="none"
            >
              <polygon
                points="30,6 54,50 6,50"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinejoin="round"
              />
            </svg>
            <svg
              viewBox="0 0 60 60"
              className="animate-float-delayed absolute left-24 top-0 h-12 w-12 text-purple-600 drop-shadow-md sm:left-28 sm:h-14 sm:w-14"
              fill="currentColor"
            >
              <polygon points="10,12 54,28 18,54" />
            </svg>
            <div className="animate-float-slow absolute left-10 top-20 h-7 w-11 rounded-full border-[5px] border-violet-400/80 sm:left-14 sm:top-24 sm:h-8 sm:w-12 sm:border-[6px]" />

            {settings.aboutImageUrl ? (
              <img
                src={settings.aboutImageUrl}
                alt={settings.aboutHeading}
                loading="lazy"
                decoding="async"
                className="relative z-10 max-h-[280px] w-auto rounded-2xl object-contain sm:max-h-[360px]"
              />
            ) : null}
          </div>

          {/* Right Copy + Skill Progress Bars */}
          <div className="md:col-span-7">
            <h2 className="text-2xl font-extrabold leading-snug text-[#0C1844] sm:text-3xl lg:text-4xl">
              {settings.aboutHeading}
            </h2>
            <p className="mt-3 text-sm font-semibold text-[#1D63FF] sm:text-base">
              {settings.aboutTagline}
            </p>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {settings.aboutDescription}
            </p>

            <div className="mt-7 space-y-5">
              {settings.skills.map((skill) => (
                <div key={skill.id}>
                  <div className="mb-2 flex items-center justify-between text-sm font-bold text-[#0C1844]">
                    <span>{skill.label}</span>
                    <span>{skill.percentage}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[#1D63FF] transition-all duration-700"
                      style={{ width: `${skill.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {settings.websitesPosition === "before_services" && websitesSection}

      {/* 5. Services We Provide (Deep Navy Grid) */}
      <section
        id="services"
        className="relative scroll-mt-20 overflow-hidden bg-[#08184B] py-20 text-white"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 25% 25%, #2563eb 0%, transparent 45%), radial-gradient(circle at 80% 80%, #1d4ed8 0%, transparent 40%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              {settings.servicesHeading}
            </h2>
            <p className="mt-2.5 text-sm text-blue-200/85 sm:text-base">
              {settings.servicesSubheading}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 border-l border-t border-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <div
                key={service.id}
                className="flex flex-col items-center border-b border-r border-white/10 px-6 py-10 text-center transition hover:bg-white/[0.04]"
              >
                <ServiceIcon
                  iconName={service.iconName}
                  iconImageUrl={service.iconImageUrl}
                  title={service.title}
                />
                <h3 className="mt-5 text-base font-bold text-white sm:text-lg">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-blue-100/75">
                  {service.description}
                </p>
              </div>
            ))}

            {/* Last Grid Cell: Bright Blue Contact Now Card */}
            <div className="flex min-h-[210px] items-center justify-center border-b border-r border-white/10 bg-[#1D63FF] p-8">
              <WhatsAppButton
                phone={settings.whatsappNumber}
                message={settings.whatsappMsgContactNow}
                label={settings.servicesCtaText}
                sourceButton="services_contact_now"
                trackingEnabled={settings.trackingEnabled}
                metaEventName={settings.metaWhatsappEvent}
                className="rounded-md border border-white/75 bg-transparent px-6 py-3 text-sm font-bold text-white hover:bg-white hover:text-[#1D63FF] sm:text-base"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Stats Counter Section */}
      <StatsSection stats={stats} />

      {settings.websitesPosition === "before_portfolio" && websitesSection}

      {/* 7. Portfolio Proof Gallery with Filter Tabs */}
      <PortfolioGallery
        categories={settings.portfolioCategories}
        items={portfolio}
        trackingEnabled={settings.trackingEnabled}
      />

      {settings.websitesPosition === "after_portfolio" && websitesSection}

      {/* 8. Meet The Team Members (Vibrant Blue Section) */}
      <section
        id="team"
        className="relative scroll-mt-20 overflow-hidden bg-gradient-to-br from-[#1662FF] via-[#1C6FFF] to-[#237CFF] py-20 text-white"
      >
        {/* Subtle decorative curve & floating accents */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
          viewBox="0 0 1200 500"
          fill="none"
        >
          <path
            d="M0 120 Q 300 40 600 180 T 1200 100"
            stroke="white"
            strokeWidth="2"
          />
          <path
            d="M0 380 Q 400 280 800 410 T 1200 320"
            stroke="white"
            strokeWidth="2"
          />
        </svg>
        <div className="pointer-events-none absolute left-10 top-1/2 hidden h-12 w-12 -translate-y-1/2 rotate-12 rounded-xl bg-gradient-to-tr from-rose-400 via-amber-300 to-cyan-300 opacity-90 md:block" />
        <div className="pointer-events-none absolute right-10 top-1/2 hidden h-14 w-14 -translate-y-1/2 rounded-full border-[10px] border-cyan-300/80 border-t-transparent border-l-transparent md:block" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              {settings.teamHeading}
            </h2>
            <p className="mt-2.5 text-sm text-blue-100 sm:text-base">
              {settings.teamSubheading}
            </p>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-6">
            {team.map((member) => (
              <div
                key={member.id}
                className="w-full max-w-[290px] overflow-hidden rounded-sm bg-white text-center shadow-xl transition hover:-translate-y-1"
              >
                <div className="p-3 pb-0">
                  <div className="aspect-square w-full overflow-hidden bg-slate-100">
                    {member.imageUrl ? (
                      <img
                        src={member.imageUrl}
                        alt={member.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                </div>
                <div className="px-4 py-5">
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#0C1844] sm:text-base">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Bottom CTA Banner (Deep Navy) */}
      <section className="bg-[#08184B] py-14 text-white sm:py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:px-6 md:grid-cols-12 md:gap-10">
          <div className="text-center md:col-span-7 md:text-left">
            <h2 className="mx-auto max-w-xl text-2xl font-extrabold leading-snug sm:text-3xl md:mx-0 lg:text-4xl">
              {settings.bottomCtaHeading}
            </h2>

            <div className="mt-5 space-y-3 text-sm text-blue-100/90 sm:text-base">
              {settings.bottomCtaBullet1 && (
                <div className="flex items-center justify-center gap-2.5 md:justify-start">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-amber-400" />
                  <span>{settings.bottomCtaBullet1}</span>
                </div>
              )}
              {settings.bottomCtaBullet2 && (
                <div className="flex items-center justify-center gap-2.5 md:justify-start">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
                  <span>{settings.bottomCtaBullet2}</span>
                </div>
              )}
            </div>

            <div className="mt-7 flex justify-center md:justify-start">
              <WhatsAppButton
                phone={settings.whatsappNumber}
                message={settings.whatsappMsgLetsTalk}
                label={settings.bottomCtaButtonText}
                sourceButton="bottom_cta_lets_talk"
                trackingEnabled={settings.trackingEnabled}
                metaEventName={settings.metaWhatsappEvent}
                className="rounded-md bg-[#1D63FF] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 sm:text-base"
              />
            </div>
          </div>

          <div className="flex justify-center md:col-span-5">
            {settings.bottomCtaImageUrl ? (
              <img
                src={settings.bottomCtaImageUrl}
                alt="Performance Marketing Consultation"
                loading="lazy"
                decoding="async"
                className="max-h-52 w-auto object-contain sm:max-h-64"
              />
            ) : null}
          </div>
        </div>
      </section>

      {/* 10. Footer */}
      <footer className="border-t border-slate-100 bg-white pt-14">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 pb-12 sm:px-6 md:grid-cols-3">
          {/* Contact Us */}
          <div>
            <h3 className="text-base font-extrabold text-[#0C1844]">Contact Us</h3>
            <div className="mt-4 space-y-2.5 text-sm text-slate-600">
              <p className="font-semibold text-slate-500">Phone Number</p>
              <a
                href={`tel:${settings.contactPhone}`}
                className="flex items-center gap-2 font-bold text-[#1D63FF] hover:underline"
              >
                <Phone className="h-4 w-4" />
                <span>{settings.contactPhone}</span>
              </a>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-center gap-2 pt-1 text-slate-600 hover:text-[#1D63FF]"
              >
                <Mail className="h-4 w-4" />
                <span>{settings.contactEmail}</span>
              </a>
            </div>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-base font-extrabold text-[#0C1844]">Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-500">
              <li>
                <a href="#about" className="hover:text-[#1D63FF]">
                  About Us
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#1D63FF]">
                  Our Services
                </a>
              </li>
              <li>
                <a href="#portfolio" className="hover:text-[#1D63FF]">
                  Case Studies
                </a>
              </li>
              <li>
                <a href="/admin" className="font-semibold text-slate-600 hover:text-[#1D63FF]">
                  Admin Panel
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-base font-extrabold text-[#0C1844]">Newsletters</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              {settings.newsletterDescription}
            </p>
            <NewsletterForm trackingEnabled={settings.trackingEnabled} />

            <div className="mt-4 flex items-center gap-3 text-sm text-slate-500">
              <span className="font-semibold text-[#0C1844]">Follow:</span>
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="text-slate-600 hover:text-[#1D63FF]"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {settings.linkedinUrl && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="text-slate-600 hover:text-[#1D63FF]"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="text-slate-600 hover:text-[#1D63FF]"
                >
                  <Instagram className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Copyright Bottom Strip */}
        <div className="bg-slate-50 py-4">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6">
            <span className="w-8" />
            <p className="text-center text-xs text-slate-500 sm:text-sm">
              {settings.copyrightText}
            </p>
            <a
              href="#home"
              aria-label="Scroll to top"
              className="flex h-8 w-8 items-center justify-center rounded bg-[#08184B] text-white transition hover:bg-[#1D63FF]"
            >
              <ArrowUp className="h-4 w-4" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
