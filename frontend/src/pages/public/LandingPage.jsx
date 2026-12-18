import HeroSection from './landing/HeroSection';
import CorridorSection from './landing/CorridorSection';
import HowItWorksSection from './landing/HowItWorksSection';
import AudienceSection from './landing/AudienceSection';
import ClosingCta from './landing/ClosingCta';

export default function LandingPage() {
  return (
    <>

      <title>دَرْب — شبكة الشحن الذكية</title>
      <HeroSection />
      <CorridorSection />
      <HowItWorksSection />
      <AudienceSection />
      <ClosingCta />
    </>
  );
}