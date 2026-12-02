import React from 'react';
import { Camera } from 'lucide-react';

interface PropertyPhotoPlaceholderProps {
  label: string;
  replaceHint?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

export function PropertyPhotoPlaceholder({
  label,
  replaceHint,
  subtitle = 'Actual photograph of Talalla Beliwatta Resort pending owner upload',
  compact = false,
  className = '',
}: PropertyPhotoPlaceholderProps) {
  return (
    <div
      className={`relative w-full h-full bg-[#EDF6F2] border border-[#D5EAE0] flex flex-col items-center justify-center text-center overflow-hidden ${
        compact ? 'px-5 py-6' : 'p-8 sm:p-10'
      } ${className}`}
    >
      <div className="relative z-10 flex flex-col items-center max-w-[340px]">
        <div className="w-11 h-11 rounded-full bg-white border border-[#D5EAE0] flex items-center justify-center text-[#178563] mb-3 shadow-[0_2px_6px_rgba(20,51,42,0.06)]">
          <Camera className="w-5 h-5 stroke-[1.7]" />
        </div>
        <p className="text-[12px] font-semibold text-[#178563] mb-1">
          Property Photograph Slot
        </p>
        <p
          className={`font-display font-semibold text-[#14332A] leading-snug ${
            compact ? 'text-[17px]' : 'text-[20px] sm:text-[22px]'
          }`}
        >
          {label}
        </p>
        {!compact && (
          <p className="text-[13px] text-[#415F55] leading-relaxed mt-2">
            {subtitle}
          </p>
        )}
        {!compact && replaceHint && (
          <p className="text-[12px] text-[#5F7B71] mt-2 break-all">
            Replace with: {replaceHint}
          </p>
        )}
      </div>
    </div>
  );
}
