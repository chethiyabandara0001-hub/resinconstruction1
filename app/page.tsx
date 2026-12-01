import React from 'react';
import { HomeHero } from '@/components/HomeHero';
import { HeroCrossSection } from '@/components/HeroCrossSection';
import { TrendingCarousel } from '@/components/TrendingCarousel';
import { AmenitiesAndAbout } from '@/components/AmenitiesAndAbout';
import { Footer } from '@/components/Footer';

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#FFFEFA] text-[#14332A]">
      <HomeHero />
      <HeroCrossSection />
      <TrendingCarousel />
      <AmenitiesAndAbout />
      <Footer />
    </main>
  );
}
