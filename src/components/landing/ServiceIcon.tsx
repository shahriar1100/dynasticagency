import {
  BarChart3,
  Globe,
  Lightbulb,
  Megaphone,
  Play,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";

interface ServiceIconProps {
  iconName: string;
  iconImageUrl?: string;
  title: string;
}

export function ServiceIcon({ iconName, iconImageUrl, title }: ServiceIconProps) {
  if (iconImageUrl) {
    return (
      <img
        src={iconImageUrl}
        alt={title}
        loading="lazy"
        decoding="async"
        className="h-11 w-11 rounded-xl object-contain"
      />
    );
  }

  switch (iconName) {
    case "meta":
      return (
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-500/20 text-blue-400 ring-1 ring-blue-400/40">
          <span className="text-xl font-extrabold tracking-tighter">∞</span>
        </div>
      );
    case "google":
      return (
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30">
          <Search className="h-5 w-5" />
        </div>
      );
    case "globe":
      return (
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300 ring-1 ring-cyan-300/30">
          <Globe className="h-5 w-5" />
        </div>
      );
    case "youtube":
      return (
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/20 text-red-400 ring-1 ring-red-400/40">
          <Play className="h-5 w-5 fill-current" />
        </div>
      );
    case "megaphone":
      return (
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300 ring-1 ring-sky-300/30">
          <Megaphone className="h-5 w-5" />
        </div>
      );
    case "tracking":
      return (
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-400/20 text-indigo-300 ring-1 ring-indigo-300/30">
          <BarChart3 className="h-5 w-5" />
        </div>
      );
    case "lightbulb":
      return (
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-300/30">
          <Lightbulb className="h-5 w-5" />
        </div>
      );
    case "growth":
      return (
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-400/15 text-purple-300 ring-1 ring-purple-300/30">
          <TrendingUp className="h-5 w-5" />
        </div>
      );
    default:
      return (
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/15 text-blue-300 ring-1 ring-blue-300/30">
          <Sparkles className="h-5 w-5" />
        </div>
      );
  }
}
