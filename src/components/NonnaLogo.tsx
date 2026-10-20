import React from 'react';

interface NonnaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

export const NonnaLogo: React.FC<NonnaLogoProps> = ({ size = 'md', className = '', onClick }) => {
  const dimensions = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';

  return (
    <div
      onClick={onClick}
      className={`relative ${dimensions} rounded-2xl bg-[#F4EFE6] border border-stone-200/80 shadow-xs flex items-center justify-center overflow-hidden shrink-0 ${
        onClick ? 'cursor-pointer hover:scale-105 active:scale-95 transition-transform' : ''
      } ${className}`}
    >
      <img
        src="/src/assets/images/nonna_wooden_spoon_logo_1792420169945.jpg"
        alt="Logo Nonna - Letra N con cuchara de madera humeante"
        className="w-full h-full object-cover scale-110"
        referrerPolicy="no-referrer"
      />
    </div>
  );
};
