'use client';

import React, { useEffect } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
} from '@vis.gl/react-google-maps';

// Coordinates resolved from https://maps.app.goo.gl/b7rT9CvvuckEwffz7 (Talalla Beliwatta Resort)
export const RESORT_LOCATION = {
  lat: 5.9498359,
  lng: 80.6345957,
} as const;

let quotaHookInstalled = false;

function installMapsQuotaInterceptor() {
  if (typeof window === 'undefined' || quotaHookInstalled) return;
  quotaHookInstalled = true;

  (window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };

  const origError = console.error;
  console.error = (...args: unknown[]) => {
    origError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (
      msg.includes('OverQuotaMapError') ||
      msg.includes('QuotaExceededError')
    ) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };
}

export function ResortMapSection() {
  useEffect(() => {
    installMapsQuotaInterceptor();
  }, []);

  const apiKey =
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    '';

  return (
    <section
      aria-label="Talalla Beliwatta Resort satellite map location"
      data-testid="resort-map-section"
      className="w-full h-[460px] sm:h-[520px] md:h-[560px] bg-[#0E332B] border-t border-[#D5EAE0] relative overflow-hidden"
    >
      {apiKey ? (
        <APIProvider apiKey={apiKey} libraries={['marker']} language="en" region="LK">
          <div className="w-full h-full">
            <GoogleMap
              mapId="DEMO_MAP_ID"
              mapTypeId="hybrid"
              defaultCenter={RESORT_LOCATION}
              defaultZoom={17}
              disableDefaultUI={true}
              zoomControl={false}
              mapTypeControl={false}
              streetViewControl={false}
              fullscreenControl={false}
              rotateControl={false}
              scaleControl={false}
              keyboardShortcuts={false}
              gestureHandling="cooperative"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              <AdvancedMarker
                position={RESORT_LOCATION}
                title="Talalla Beliwatta Resort"
              >
                <Pin
                  background="#EA4335"
                  borderColor="#B31412"
                  glyphColor="#FFFFFF"
                  scale={1.25}
                />
              </AdvancedMarker>
            </GoogleMap>
          </div>
        </APIProvider>
      ) : (
        <iframe
          title="Talalla Beliwatta Resort satellite location map"
          width="100%"
          height="100%"
          style={{ border: 0, minWidth: '200px', minHeight: '200px' }}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          src={`https://maps.google.com/maps?q=${RESORT_LOCATION.lat},${RESORT_LOCATION.lng}&t=h&z=17&ie=UTF8&iwloc=&output=embed`}
        />
      )}
    </section>
  );
}
