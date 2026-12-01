'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PROPERTY_BRAND } from '@/lib/propertyConfig';
import { BookingInquiryForm } from '@/components/BookingInquiryForm';

interface ContactCallbackModalProps {
  isOpen: boolean;
  accommodationName: string | null;
  onClose: () => void;
}

export function ContactCallbackModal({
  isOpen,
  accommodationName,
  onClose,
}: ContactCallbackModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#0E2E26]/45 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[600px] bg-white text-[#14332A] border border-[#D5EAE0] rounded-2xl px-7 sm:px-10 py-8 sm:py-10 shadow-2xl my-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking enquiry modal"
              className="absolute top-5 right-5 w-10 h-10 rounded-lg inline-flex items-center justify-center text-[#415F55] hover:text-[#14332A] hover:bg-[#EDF6F2] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[1.7]" />
            </button>

            <div className="mb-6 pr-8">
              <p className="text-[13px] font-semibold text-[#178563] mb-1">
                {PROPERTY_BRAND.name}
              </p>
              <h2
                id="inquiry-modal-title"
                className="font-display font-semibold text-[26px] sm:text-[30px] leading-tight text-[#14332A]"
              >
                Booking &amp; Availability Enquiry
              </h2>
              <p className="text-[14px] text-[#415F55] leading-relaxed mt-2">
                Share your preferred dates and guest details to enquire about availability at{' '}
                {PROPERTY_BRAND.name}.
              </p>
            </div>

            <BookingInquiryForm
              key={accommodationName ?? 'general'}
              defaultAccommodationName={accommodationName}
              variant="modal"
              onClose={onClose}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
