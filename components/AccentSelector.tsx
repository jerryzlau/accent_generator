"use client";
import { ACCENT_LIST } from "@/lib/accents";
import type { AccentId } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  value: AccentId;
  onChange: (id: AccentId) => void;
  className?: string;
}

export function AccentSelector({ value, onChange, className }: Props) {
  return (
    <div className={cn("grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2", className)}>
      {ACCENT_LIST.map((accent) => {
        const isSelected = accent.id === value;
        return (
          <button
            key={accent.id}
            onClick={() => onChange(accent.id)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-3 text-sm font-medium transition-all duration-150",
              "hover:scale-105 active:scale-95",
              isSelected
                ? "border-white/60 bg-white/15 text-white shadow-lg"
                : "border-white/10 bg-white/5 text-white/60 hover:border-white/30 hover:text-white/80"
            )}
            style={isSelected ? { borderColor: accent.color, boxShadow: `0 0 12px ${accent.color}55` } : {}}
          >
            <span className="text-2xl leading-none">{accent.flag}</span>
            <span className="text-xs text-center leading-tight">{accent.name}</span>
          </button>
        );
      })}
    </div>
  );
}
