'use client';

const Logo = () => {
  return (
    <div className="fixed left-8 top-8 flex items-center gap-3 z-50">
      <div className="flex flex-col gap-[2px]">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="w-6 bg-[#0a0a0a]"
            style={{
              height: i % 2 === 0 ? '3px' : '2px',
            }}
          />
        ))}
      </div>
      <span className="text-2xl font-normal text-[#0a0a0a]">David AI</span>
    </div>
  );
};

export default Logo;
