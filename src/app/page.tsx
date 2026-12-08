import React from "react";
import { HeroSection } from "@/components/HeroSection";
import { PreorderStatusSection } from "@/components/PreorderStatusSection";
import { FeaturedCookiesSection } from "@/components/FeaturedCookiesSection";
import { AboutSection } from "@/components/AboutSection";
import { PickupInfoSection } from "@/components/PickupInfoSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <PreorderStatusSection />
      <FeaturedCookiesSection />
      <AboutSection />
      <PickupInfoSection />
    </>
  );
}
