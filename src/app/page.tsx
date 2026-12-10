import {
  HeroSection,
  IntroSection,
  FeaturedProductsSection,
  ServicesSection,
  WhyChooseSection,
  IndustriesAndProjectsSection,
  EngagementAndTestimonialsSection,
  CtaBannerSection,
} from "@/components/home/HomeSections";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <IntroSection />
      <FeaturedProductsSection />
      <ServicesSection />
      <WhyChooseSection />
      <IndustriesAndProjectsSection />
      <EngagementAndTestimonialsSection />
      <CtaBannerSection />
    </>
  );
}
