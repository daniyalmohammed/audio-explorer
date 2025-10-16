import Logo from '@/components/Logo';
import Navigation from '@/components/Navigation';
import HeroSection from '@/components/HeroSection';
import UnifiedSearchSection from '@/components/UnifiedSearchSection';
import EmbeddingVizSection from '@/components/EmbeddingVizSection';
import EmbeddingsManager from '@/components/EmbeddingsManager';

export default function Home() {
  return (
    <main className="relative">
      <Logo />
      <Navigation />
      <HeroSection />
      <UnifiedSearchSection />
      <EmbeddingVizSection />
      <EmbeddingsManager />
    </main>
  );
}
