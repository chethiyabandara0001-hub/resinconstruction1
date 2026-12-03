'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { MessageCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { buildWhatsAppUrl } from '@/lib/booking';
import { useVilla } from '@/components/VillaProvider';

export function FloatingBookingSpeedDial() {
  const { siteContent } = useVilla();
  const FLOATING_BOOKING_CHANNELS = siteContent.floatingChannels;
  const PROPERTY_BRAND = siteContent.brand;
  const PROPERTY_CONTACT = siteContent.contact;
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isOpen = isHovered || isPinned;

  const verifiedWhatsapp = buildWhatsAppUrl(
    PROPERTY_CONTACT,
    `Hello ${PROPERTY_BRAND.name}, I would like to enquire about availability for an upcoming stay.`
  );

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDownOutside = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsHovered(false);
        setIsPinned(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsHovered(false);
        setIsPinned(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDownOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDownOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleTriggerClick = () => {
    if (isPinned) {
      setIsPinned(false);
      setIsHovered(false);
    } else {
      setIsPinned(true);
    }
  };

  return (
    <div
      ref={containerRef}
      data-testid="floating-booking-speed-dial"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex flex-col items-center"
    >
      {/* Unwrapped Icon-Only Stack Expanding to Top */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="floating-booking-channels"
            role="menu"
            aria-label="Direct booking and messaging channels"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="pb-3 flex flex-col items-center gap-2.5"
          >
            {FLOATING_BOOKING_CHANNELS.map((channel, index) => {
              const reverseIdx = FLOATING_BOOKING_CHANNELS.length - 1 - index;
              const resolvedHref =
                channel.id === 'whatsapp' && verifiedWhatsapp
                  ? verifiedWhatsapp
                  : channel.href;

              return (
                <motion.a
                  key={channel.id}
                  href={resolvedHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  title={channel.label}
                  aria-label={channel.sublabel}
                  data-testid={`floating-channel-${channel.id}`}
                  initial={{ opacity: 0, y: 20, scale: 0.78 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 14, scale: 0.78 }}
                  transition={{
                    duration: 0.24,
                    delay: reverseIdx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{ backgroundColor: channel.badgeColor }}
                  className="group w-12 h-12 rounded-full border-2 border-white shadow-[0_8px_22px_rgba(26,38,32,0.22)] flex items-center justify-center transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#52745C]"
                >
                  <Image
                    src={channel.logoSrc}
                    alt={`${channel.label} logo`}
                    width={22}
                    height={22}
                    referrerPolicy="no-referrer"
                    className="w-5.5 h-5.5 object-contain"
                  />
                </motion.a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Contact Icon Trigger Button (Unwraps to Top on Hover or Single Touch/Click) */}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="floating-booking-channels"
        aria-label={
          isOpen
            ? 'Close Airbnb, Booking.com and WhatsApp quick links'
            : 'Open Airbnb, Booking.com and WhatsApp quick links'
        }
        data-testid="floating-booking-trigger"
        onClick={handleTriggerClick}
        className={`group relative w-14 h-14 rounded-full border-2 border-[#D0A878] shadow-[0_10px_28px_rgba(24,61,53,0.32)] flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D0A878] ${
          isOpen
            ? 'bg-[#30312C] text-[#F7F3EA]'
            : 'bg-[#183D35] hover:bg-[#122E28] text-[#F7F3EA]'
        }`}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-[#F7F3EA]" />
        ) : (
          <MessageCircle className="w-6 h-6 text-[#D0A878] stroke-[1.9]" />
        )}
      </button>
    </div>
  );
}
