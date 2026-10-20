import React from 'react';
import { FoodItem } from '../types';
import { getExpiryInfo } from '../utils/expiry';

interface FoodItem3DProps {
  item: FoodItem;
  onClick: (item: FoodItem) => void;
  size?: 'normal' | 'compact';
}

export const FoodItem3D: React.FC<FoodItem3DProps> = ({ item, onClick, size = 'normal' }) => {
  const expiryInfo = getExpiryInfo(item.expiryDate);

  // Pixar/Apple 3D Product Lighting & Colors
  const getRenderDetails = () => {
    switch (item.iconName) {
      case 'spinach':
        return {
          gradient: 'from-[#34D399] via-[#10B981] to-[#047857]',
          innerGlow: 'rgba(52, 211, 153, 0.45)',
          emoji: '🥬',
          shadowColor: 'rgba(6, 78, 59, 0.35)',
        };
      case 'cheese':
      case 'cheese-wedge':
        return {
          gradient: 'from-[#FDE047] via-[#F59E0B] to-[#D97706]',
          innerGlow: 'rgba(253, 224, 71, 0.5)',
          emoji: '🧀',
          shadowColor: 'rgba(180, 83, 9, 0.35)',
        };
      case 'meat':
        return {
          gradient: 'from-[#FB7185] via-[#E11D48] to-[#9F1239]',
          innerGlow: 'rgba(251, 113, 133, 0.45)',
          emoji: '🍗',
          shadowColor: 'rgba(159, 18, 57, 0.35)',
        };
      case 'tomato':
        return {
          gradient: 'from-[#F87171] via-[#EF4444] to-[#B91C1C]',
          innerGlow: 'rgba(248, 113, 113, 0.5)',
          emoji: '🍅',
          shadowColor: 'rgba(185, 28, 28, 0.35)',
        };
      case 'egg':
        return {
          gradient: 'from-[#FEF08A] via-[#FBBF24] to-[#F59E0B]',
          innerGlow: 'rgba(254, 240, 138, 0.6)',
          emoji: '🥚',
          shadowColor: 'rgba(217, 119, 6, 0.3)',
        };
      case 'carrot':
        return {
          gradient: 'from-[#FB923C] via-[#EA580C] to-[#C2410C]',
          innerGlow: 'rgba(251, 146, 60, 0.5)',
          emoji: '🥕',
          shadowColor: 'rgba(194, 65, 12, 0.35)',
        };
      case 'bowl':
        return {
          gradient: 'from-[#A3E635] via-[#65A30D] to-[#3F6212]',
          innerGlow: 'rgba(163, 230, 53, 0.45)',
          emoji: '🍲',
          shadowColor: 'rgba(63, 98, 18, 0.35)',
        };
      case 'milk':
        return {
          gradient: 'from-[#BAE6FD] via-[#60A5FA] to-[#2563EB]',
          innerGlow: 'rgba(186, 230, 253, 0.55)',
          emoji: '🥛',
          shadowColor: 'rgba(37, 99, 235, 0.3)',
        };
      default:
        return {
          gradient: 'from-[#FED7AA] via-[#FB923C] to-[#EA580C]',
          innerGlow: 'rgba(254, 215, 170, 0.5)',
          emoji: item.emoji || '🥑',
          shadowColor: 'rgba(180, 83, 9, 0.3)',
        };
    }
  };

  const details = getRenderDetails();
  const isRed = expiryInfo.status === 'danger';

  return (
    <button
      type="button"
      onClick={() => onClick(item)}
      className="group relative flex flex-col items-center focus:outline-none transition-transform duration-200 active:scale-90 text-left cursor-pointer"
      title={`${item.name} · ${expiryInfo.label}`}
    >
      {/* 3D Pixar Product Container */}
      <div className="relative flex items-center justify-center">
        
        {/* Soft Ambient Studio Glow / Aura */}
        <div
          className={`absolute inset-0 rounded-[22px] transition-all duration-300 pointer-events-none ${
            isRed
              ? 'aura-red-pulse'
              : expiryInfo.status === 'warning'
              ? 'ring-2 ring-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.7)]'
              : 'ring-2 ring-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.65)]'
          }`}
          style={{
            margin: '-4px',
          }}
        />

        {/* 3D Toy/Product Capsule (Pixar / Apple Aesthetic) */}
        <div
          className={`relative z-10 ${
            size === 'compact' ? 'w-14 h-14' : 'w-16 h-16'
          } rounded-[20px] bg-gradient-to-br ${details.gradient} p-[2px] shadow-lg flex items-center justify-center overflow-hidden transform group-hover:-translate-y-1.5 transition-all duration-300`}
          style={{
            boxShadow: `0 10px 18px -3px ${details.shadowColor}, 0 4px 6px -2px rgba(0,0,0,0.06)`,
          }}
        >
          {/* Top-Left Studio Keylight Specular Sheen */}
          <div className="absolute top-1 left-1.5 w-7 h-3 rounded-full bg-gradient-to-r from-white/80 to-transparent blur-[1px] pointer-events-none transform -rotate-12" />

          {/* Top Half Glass Refraction Gloss */}
          <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/45 via-white/15 to-transparent rounded-t-[18px] pointer-events-none" />

          {/* Inner Studio Chamber */}
          <div className="w-full h-full rounded-[18px] bg-white/18 backdrop-blur-xs flex items-center justify-center relative overflow-hidden">
            
            {/* Ambient Internal Glow */}
            <div
              className="absolute inset-0 opacity-40 blur-xs pointer-events-none"
              style={{ background: details.innerGlow }}
            />

            {/* 3D Food Item with Realistic Depth */}
            <span
              className={`${
                size === 'compact' ? 'text-2xl' : 'text-3xl'
              } select-none drop-shadow-[0_6px_8px_rgba(0,0,0,0.32)] transform transition-transform duration-300 group-hover:scale-115`}
            >
              {details.emoji}
            </span>
          </div>

          {/* Bottom Ambient Ground Fill Light */}
          <div className="absolute inset-x-2 bottom-0 h-2 bg-gradient-to-t from-white/20 to-transparent rounded-b-[18px] pointer-events-none" />
        </div>

        {/* Studio Status Pip Badge */}
        <div
          className={`absolute -top-1.5 -right-1.5 z-20 w-4 h-4 rounded-full border-2 border-white shadow-md flex items-center justify-center text-[9px] font-black ${
            isRed
              ? 'bg-rose-500 text-white animate-pulse ring-2 ring-rose-300/60'
              : expiryInfo.status === 'warning'
              ? 'bg-amber-400 text-amber-950 ring-1 ring-amber-200'
              : 'bg-emerald-500 text-white ring-1 ring-emerald-200'
          }`}
        >
          {isRed ? '!' : expiryInfo.daysRemaining <= 3 ? `${expiryInfo.daysRemaining}d` : '✓'}
        </div>
      </div>

      {/* Realistic Glass Shelf Contact Shadow with Optical Diffusion */}
      <div className="w-11 h-2 bg-gradient-to-r from-transparent via-stone-900/18 to-transparent rounded-full blur-[2px] -mt-0.5 mb-1 group-hover:scale-75 group-hover:opacity-60 transition-all duration-300 pointer-events-none" />

      {/* Product Typography Label - name only, quantity visible on tap */}
      <div className="w-20 text-center flex flex-col items-center">
        <span className="text-[11px] font-bold text-stone-800 leading-tight truncate w-full group-hover:text-[#FF5A1F] transition-colors">
          {item.name}
        </span>
      </div>
    </button>
  );
};
