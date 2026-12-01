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
  subtitle = 'Actual photograph of Talalla Beliatte Villa pending owner upload',
  compact = false,
  className = '',
}: PropertyPhotoPlaceholderProps) {
  return (
    <div
      className={`relative w-full h-full bg-[#F1F3EE] border border-[#E6E9E2] flex flex-col items-center justify-center text-center overflow-hidden ${
        compact ? 'px-5 py-6' : 'p-8 sm:p-10'
      } ${className}`}
    >
      <div className="relative z-10 flex flex-col items-center max-w-[340px]">
        <div className="w-11 h-11 rounded-full bg-white border border-[#E6E9E2] flex items-center justify-center text-[#52745C] mb-3 shadow-[0_1px_2px_rgba(38,53,46,0.05)]">
          <Camera className="w-5 h-5 stroke-[1.6]" />
        </div>
        <p className="text-[12px] font-medium text-[#52745C] mb-1">
          Property Photograph Slot
        </p>
        <p
          className={`font-display font-semibold text-[#26352E] leading-snug ${
            compact ? 'text-[17px]' : 'text-[20px] sm:text-[22px]'
          }`}
        >
          {label}
        </p>
        {!compact && (
          <p className="text-[13px] text-[#5A655E] leading-relaxed mt-2">
            {subtitle}
          </p>
        )}
        {!compact && replaceHint && (
          <p className="text-[12px] text-[#747D76] mt-2 break-all">
            Replace with: {replaceHint}
          </p>
        )}
      </div>
    </div>
  );
}
