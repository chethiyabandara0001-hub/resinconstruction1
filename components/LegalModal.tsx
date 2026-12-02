'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PROPERTY_BRAND } from '@/lib/propertyConfig';

interface LegalModalProps {
  doc: 'terms' | 'privacy' | null;
  onClose: () => void;
}

export function LegalModal({ doc, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!doc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doc, onClose]);

  return (
    <AnimatePresence>
      {doc && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#0E2E26]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[560px] bg-white border border-[#D5EAE0] rounded-2xl text-[#14332A] px-8 sm:px-10 py-9 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close legal dialog"
              className="absolute top-5 right-5 w-10 h-10 rounded-lg inline-flex items-center justify-center text-[#415F55] hover:text-[#14332A] hover:bg-[#EDF6F2] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2
              id="legal-modal-title"
              className="font-display font-semibold text-[26px] leading-tight text-[#14332A] mb-4"
            >
              {doc === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
            </h2>

            {doc === 'terms' ? (
              <div className="space-y-4 text-[14px] text-[#415F55] leading-relaxed">
                <p>
                  Enquiries submitted through the {PROPERTY_BRAND.name} website are requests for
                  room availability, rates, and travel information. Submitting an enquiry does not
                  constitute a confirmed booking until confirmed directly by {PROPERTY_BRAND.name}.
                </p>
                <p>
                  Accommodation details, nightly rates, check-in and check-out policies, and
                  cancellation terms are confirmed directly with guests prior to reservation
                  confirmation.
                </p>
                <p>
                  Saved shortlist selections remain stored locally in your browser to help you
                  compare options while planning your visit to Sri Lanka&apos;s southern coastline.
                </p>
                <p>
                  This website integrates Google Maps features and content; use of Google Maps
                  features is subject to the current{' '}
                  <a
                    href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#178563] underline"
                  >
                    Google Maps/Google Earth Additional Terms of Service
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#178563] underline"
                  >
                    Google Privacy Policy
                  </a>
                  .
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-[14px] text-[#415F55] leading-relaxed">
                <p>
                  {PROPERTY_BRAND.name} respects your privacy. Personal details entered into our
                  booking enquiry and contact forms—such as your name, email address, contact
                  number, travel dates, and special requests—are used solely to respond to your stay
                  enquiry.
                </p>
                <p>
                  We do not sell or share guest enquiry details with unrelated third parties.
                  Shortlist items saved on this website are stored locally on your own device.
                </p>
              </div>
            )}

            <div className="mt-7">
              <button
                type="button"
                onClick={onClose}
                className="bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium px-6 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
