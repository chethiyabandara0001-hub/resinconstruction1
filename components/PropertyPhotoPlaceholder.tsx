import React from 'react';
import { Compass, Palmtree } from 'lucide-react';

interface PropertyPhotoPlaceholderProps {
  label: string;
  replaceHint?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

function cleanPublicTitle(raw: string): string {
  const cleaned = raw
    .replace(/actual\s+room\s+photograph\s*/i, 'Coastal Suite ')
    .replace(/actual\s+property\s+photograph\s*/i, 'Talalla Sanctuary ')
    .replace(/replace\s+with.*/i, '')
    .replace(/upload\s+via.*/i, '')
    .trim();
  return cleaned || 'Talalla Beliwatta Sanctuary';
}

export function PropertyPhotoPlaceholder({
  label,
  compact = false,
  className = '',
}: PropertyPhotoPlaceholderProps) {
  const displayTitle = cleanPublicTitle(label);

  return (
    <div
      role="img"
      aria-label={`${displayTitle} — Talalla Beliwatta Resort`}
      className={`relative w-full h-full bg-gradient-to-br from-[#183D35] via-[#1D493F] to-[#122D27] text-[#F7F3EA] flex flex-col items-center justify-center text-center overflow-hidden select-none ${
        compact ? 'px-5 py-6' : 'p-8 sm:p-10'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(208,168,120,0.22)_0%,transparent_62%)] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-3 sm:inset-4 border border-[#D0A878]/25 rounded-lg pointer-events-none"
      />

      <div className="relative z-10 flex flex-col items-center max-w-[320px]">
        <div className="w-11 h-11 rounded-full border border-[#D0A878]/40 bg-[#D0A878]/12 flex items-center justify-center text-[#D0A878] mb-3">
          {compact ? (
            <Palmtree className="w-5 h-5 stroke-[1.4]" />
          ) : (
            <Compass className="w-5 h-5 stroke-[1.4]" />
          )}
        </div>
        <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#D0A878] mb-1.5">
          Talalla · Southern Coast
        </p>
        <p
          className={`font-display font-medium text-[#F7F3EA] leading-snug ${
            compact ? 'text-[19px]' : 'text-[23px] sm:text-[26px]'
          }`}
        >
          {displayTitle}
        </p>
        {!compact && (
          <div className="mt-3 flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase text-[#F7F3EA]/70">
            <span className="w-5 h-[1px] bg-[#D0A878]/45" />
            <span>Sri Lanka</span>
            <span className="w-5 h-[1px] bg-[#D0A878]/45" />
          </div>
        )}
      </div>
    </div>
  );
}
