"use client";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Props {
  href: string;
  icon: string;
  title: string;
  description: string;
  color: string;
  gradient: string;
}

export function FeatureCard({ href, icon, title, description, color, gradient }: Props) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex flex-col gap-4 rounded-3xl border border-white/10 p-6 transition-all duration-200",
        "hover:border-white/20 hover:scale-[1.02] hover:shadow-2xl active:scale-[0.98]",
        "bg-white/5 backdrop-blur-sm"
      )}
      style={{ transition: "transform 0.15s, box-shadow 0.15s, border-color 0.15s" }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 40px ${color}33`;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
      }}
    >
      {/* Gradient blob on hover */}
      <div
        className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: gradient }}
      />

      <div
        className="relative flex h-14 w-14 items-center justify-center rounded-2xl text-3xl"
        style={{ background: `${color}22`, border: `1px solid ${color}44` }}
      >
        {icon}
      </div>

      <div className="relative">
        <h3 className="text-lg font-bold text-white mb-1">{title}</h3>
        <p className="text-sm text-white/60 leading-relaxed">{description}</p>
      </div>

      <div
        className="relative mt-auto flex items-center gap-1 text-sm font-semibold"
        style={{ color }}
      >
        Try it →
      </div>
    </Link>
  );
}
