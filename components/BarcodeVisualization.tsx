'use client';

import { useEffect, useState } from 'react';

const BarcodeVisualization = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Define the barcode pattern with colors matching the design
  const bars = [
    { height: 85, color: '#6B46C1', delay: 0 },     // purple
    { height: 65, color: '#7C3AED', delay: 0.05 },  // purple
    { height: 90, color: '#1a1a1a', delay: 0.1 },   // black
    { height: 75, color: '#1a1a1a', delay: 0.15 },  // black
    { height: 95, color: '#1a1a1a', delay: 0.2 },   // black
    { height: 70, color: '#1a1a1a', delay: 0.25 },  // black
    { height: 85, color: '#1a1a1a', delay: 0.3 },   // black
    { height: 60, color: '#1a1a1a', delay: 0.35 },  // black
    { height: 80, color: '#404040', delay: 0.4 },   // dark gray
    { height: 50, color: '#606060', delay: 0.45 },  // gray
    { height: 70, color: '#808080', delay: 0.5 },   // gray
    { height: 45, color: '#909090', delay: 0.55 },  // light gray
    { height: 60, color: '#A0A0A0', delay: 0.6 },   // light gray
    { height: 40, color: '#B0B0B0', delay: 0.65 },  // lighter gray
    { height: 55, color: '#C0C0C0', delay: 0.7 },   // lighter gray
    { height: 35, color: '#D0D0D0', delay: 0.75 },  // very light gray
    { height: 50, color: '#E0E0E0', delay: 0.8 },   // very light gray
    { height: 30, color: '#EA580C', delay: 0.85 },  // orange-red
    { height: 45, color: '#F97316', delay: 0.9 },   // orange
    { height: 75, color: '#FB923C', delay: 0.95 },  // orange
    { height: 85, color: '#FDBA74', delay: 1.0 },   // orange
    { height: 70, color: '#FED7AA', delay: 1.05 },  // light orange
    { height: 80, color: '#FBBF24', delay: 1.1 },   // yellow-orange
    { height: 65, color: '#FCD34D', delay: 1.15 },  // yellow
    { height: 75, color: '#FDE68A', delay: 1.2 },   // yellow
    { height: 60, color: '#FEF3C7', delay: 1.25 },  // light yellow
    { height: 70, color: '#FEF9E7', delay: 1.3 },   // very light yellow
    { height: 55, color: '#F5F1EA', delay: 1.35 },  // cream
    { height: 65, color: '#D0D0D0', delay: 1.4 },   // gray
    { height: 50, color: '#B0B0B0', delay: 1.45 },  // gray
    { height: 60, color: '#909090', delay: 1.5 },   // gray
    { height: 75, color: '#808080', delay: 1.55 },  // gray
    { height: 85, color: '#606060', delay: 1.6 },   // dark gray
    { height: 70, color: '#404040', delay: 1.65 },  // dark gray
    { height: 80, color: '#1a1a1a', delay: 1.7 },   // black
    { height: 65, color: '#1a1a1a', delay: 1.75 },  // black
    { height: 75, color: '#1a1a1a', delay: 1.8 },   // black
    { height: 60, color: '#1a1a1a', delay: 1.85 },  // black
    { height: 70, color: '#1a1a1a', delay: 1.9 },   // black
    { height: 55, color: '#1a1a1a', delay: 1.95 },  // black
    { height: 85, color: '#1a1a1a', delay: 2.0 },   // black
    { height: 90, color: '#C4B5FD', delay: 2.05 },  // light purple
    { height: 75, color: '#8B5CF6', delay: 2.1 },   // purple
  ];

  return (
    <div className="w-full h-64 flex items-center justify-center gap-1 px-8 overflow-hidden">
      {bars.map((bar, index) => (
        <div
          key={index}
          className="flex-1 transition-all duration-700 ease-out"
          style={{
            height: isVisible ? `${bar.height}%` : '0%',
            backgroundColor: bar.color,
            transitionDelay: `${bar.delay * 100}ms`,
            minWidth: '8px',
            maxWidth: '20px',
          }}
        />
      ))}
    </div>
  );
};

export default BarcodeVisualization;
