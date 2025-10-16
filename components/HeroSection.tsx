'use client';

import BarcodeVisualization from './BarcodeVisualization';

const HeroSection = () => {
  const handleScrollToSearch = () => {
    const searchSection = document.getElementById('search-section');
    if (searchSection) {
      searchSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-8">
      <div className="w-full max-w-7xl">
        {/* Barcode Visualization */}
        <div className="mb-16">
          <BarcodeVisualization />
        </div>

        {/* Hero Text */}
        <div className="text-center mb-12">
          <h1 className="text-6xl md:text-7xl lg:text-8xl font-normal mb-8 leading-tight">
            AI is <em className="italic font-serif">meaningful</em> when you
            <br />
            can naturally interact with it.
          </h1>
        </div>

        {/* CTA Button */}
        <div className="flex justify-center">
          <button
            onClick={handleScrollToSearch}
            className="bg-[#0a0a0a] text-[#f5f1ea] px-8 py-4 rounded-full text-lg font-medium hover:opacity-80 transition-opacity duration-200"
          >
            Search datasets
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
