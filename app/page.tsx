"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/useAuth";
import { LandingNav } from "./(landing)/_components/LandingNav";
import { HeroSection } from "./(landing)/_components/HeroSection";
import { FeaturesSection } from "./(landing)/_components/FeaturesSection";
import { HowItWorksSection } from "./(landing)/_components/HowItWorksSection";
import { DocsSection } from "./(landing)/_components/DocsSection";
import { PricingSection } from "./(landing)/_components/PricingSection";
import { LandingFooter } from "./(landing)/_components/LandingFooter";

/**
 * Root landing page. Components live in app/(landing)/_components/
 * The (landing) route group also contains /terms.
 */
export default function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // Redirect authenticated users straight to dashboard
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) return null;

  return (
    <div className="min-h-screen bg-[#0d0d0d] flex flex-col">
      <LandingNav />
      <main id="main-content">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <DocsSection />
        <PricingSection />
      </main>
      <LandingFooter />
    </div>
  );
}
