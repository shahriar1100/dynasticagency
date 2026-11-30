"use client";

import { useEffect, useRef, useState } from "react";
import { Award, Briefcase, CheckCircle2, Trophy, Users } from "lucide-react";
import type { StatItem } from "@/types/cms";

interface StatsSectionProps {
  stats: StatItem[];
}

const THEME_STYLES: Record<
  StatItem["theme"],
  { bg: string; iconColor: string }
> = {
  cream: { bg: "bg-[#FFF6EB]", iconColor: "text-amber-500" },
  blue: { bg: "bg-[#EEF5FF]", iconColor: "text-blue-600" },
  pink: { bg: "bg-[#FFF0F4]", iconColor: "text-rose-500" },
  lavender: { bg: "bg-[#F3EEFF]", iconColor: "text-violet-600" },
};

function renderStatIcon(iconName: string, className: string) {
  switch (iconName) {
    case "briefcase":
      return <Briefcase className={className} />;
    case "award":
      return <CheckCircle2 className={className} />;
    case "trophy":
      return <Trophy className={className} />;
    case "badge":
      return <Award className={className} />;
    default:
      return <Users className={className} />;
  }
}

function AnimatedStatValue({ value, active }: { value: string; active: boolean }) {
  const match = value.match(/^(\d+)(.*)$/);
  const targetNum = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : "";
  const [displayNum, setDisplayNum] = useState(0);

  useEffect(() => {
    if (!active || targetNum === null) return;
    let rafId = 0;
    const duration = 900;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(Math.round(targetNum * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, targetNum]);

  if (targetNum === null) return <span>{value}</span>;
  return (
    <span>
      {active ? displayNum : 0}
      {suffix}
    </span>
  );
}

export function StatsSection({ stats }: StatsSectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="bg-white py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
          {stats.map((stat) => {
            const style = THEME_STYLES[stat.theme] ?? THEME_STYLES.cream;
            return (
              <div
                key={stat.id}
                className={`flex flex-col items-center justify-center rounded-md px-4 py-8 text-center transition hover:-translate-y-0.5 hover:shadow-md ${style.bg}`}
              >
                <div className="mb-3">
                  {renderStatIcon(stat.iconName, `h-7 w-7 ${style.iconColor}`)}
                </div>
                <div className="text-3xl font-extrabold tracking-tight text-[#0C1844] sm:text-4xl lg:text-[42px]">
                  <AnimatedStatValue value={stat.value} active={visible} />
                </div>
                <p className="mt-2 text-sm font-medium text-slate-600 sm:text-[15px]">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
