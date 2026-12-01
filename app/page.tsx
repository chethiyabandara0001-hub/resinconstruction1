import React from 'react';
import { HomeHero } from '@/components/HomeHero';
import { HeroCrossSection } from '@/components/HeroCrossSection';
import { TrendingCarousel } from '@/components/TrendingCarousel';
import { AmenitiesAndAbout } from '@/components/AmenitiesAndAbout';
import { Footer } from '@/components/Footer';

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#FAFAF7] text-[#26352E]">
      <HomeHero />
      <HeroCrossSection />
      <TrendingCarousel />
      <AmenitiesAndAbout />
      <Footer />
    </main>
  );
}
