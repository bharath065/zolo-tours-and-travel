import React from 'react';

export const CloudOverlay: React.FC<{
  intensity?: 'light' | 'medium' | 'heavy';
  className?: string;
}> = ({ intensity = 'light', className = '' }) => {
  const opacityMap = {
    light: 'opacity-15',
    medium: 'opacity-28',
    heavy: 'opacity-45',
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${opacityMap[intensity]} ${className}`}
    >
      <div
        className="motion-safe:animate-cloud-slow absolute -inset-x-24 -top-12 h-[50%] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at 35% 40%, rgba(242,239,231,0.14) 0%, rgba(200,206,197,0.04) 50%, transparent 75%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background:
            'linear-gradient(to top, rgba(20,32,28,0.72) 0%, rgba(20,32,28,0.22) 55%, transparent 100%)',
        }}
      />
    </div>
  );
};
