import { HeroSection } from '../components/hero/HeroSection';
import { TrustCredibilitySection } from '../components/sections/TrustCredibilitySection';
import { SolutionsSection } from '../components/sections/SolutionsSection';
import { HowSolarWorksSection } from '../components/sections/HowSolarWorksSection';
import { TechnologySection } from '../components/sections/TechnologySection';
import { InstallationJourneySection } from '../components/sections/InstallationJourneySection';
import { ProjectShowcaseSection } from '../components/sections/ProjectShowcaseSection';
import { SolarSavingsCalculator } from '../components/calculator/SolarSavingsCalculator';
import { WhyCitySolarSection } from '../components/sections/WhyCitySolarSection';
import { TestimonialsSection } from '../components/sections/TestimonialsSection';
import { FaqSection } from '../components/sections/FaqSection';
import { FinalCtaSection } from '../components/sections/FinalCtaSection';
import { usePageSeo } from '../hooks/usePageSeo';

export function HomePage() {
  usePageSeo(
    'A New Perspective on Energy',
    'Intelligently designed residential, commercial, and industrial solar installations, inverter engineering, and battery storage systems by CITY SOLAR.',
    '/',
  );

  return (
    <>
      <HeroSection />
      <TrustCredibilitySection />
      <SolutionsSection />
      <HowSolarWorksSection />
      <TechnologySection />
      <InstallationJourneySection />
      <ProjectShowcaseSection />
      <SolarSavingsCalculator />
      <WhyCitySolarSection />
      <TestimonialsSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
