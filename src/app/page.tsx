import React from "react";
import { HeroSection } from "@/components/HeroSection";
import { PreorderStatusSection } from "@/components/PreorderStatusSection";
import { FeaturedCookiesSection } from "@/components/FeaturedCookiesSection";
import { AboutSection } from "@/components/AboutSection";
import { PickupInfoSection } from "@/components/PickupInfoSection";
import {
  getProducts,
  getScheduleSettings,
} from "@/lib/store-repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, schedule] = await Promise.all([
    getProducts(),
    getScheduleSettings(),
  ]);

  return (
    <>
      <HeroSection />
      <PreorderStatusSection config={schedule.evaluated} />
      <FeaturedCookiesSection products={products} />
      <AboutSection />
      <PickupInfoSection
        slots={schedule.pickupSlots}
        pickupHours={schedule.recurringSchedule.pickupHours}
        pickupLocation={schedule.recurringSchedule.pickupLocation}
      />
    </>
  );
}
