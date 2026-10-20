import React from 'react';
import { FoodItem } from '../types';
import { getExpiryInfo } from '../utils/expiry';
import { User, AlertTriangle, ArrowRight } from 'lucide-react';
import { NonnaLogo } from './NonnaLogo';

interface HeaderProps {
  items: FoodItem[];
  profileName?: string;
  onOpenProfile: () => void;
  onNavigateToRecipes: () => void;
  onOpenNonnaStory: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  items,
  profileName = 'Familia',
  onOpenProfile,
  onNavigateToRecipes,
  onOpenNonnaStory,
}) => {
  // Find items expiring today or already expired
  const expiringTodayItems = items.filter((item) => {
    const exp = getExpiryInfo(item.expiryDate);
    return exp.status === 'danger';
  });

  const count = expiringTodayItems.length;

  return (
    <header className="sticky top-0 z-30 w-full bg-[#FAF6EF]/95 backdrop-blur-md border-b border-[#EFE7D8]">
      {/* Top Brand Bar */}
      <div className="w-full px-4 lg:px-8 py-2.5 lg:py-3 flex items-center justify-between gap-4">
        {/* Brand Logo & Slogan */}
        <button
          type="button"
          onClick={onOpenNonnaStory}
          className="flex items-center gap-2.5 lg:gap-3 text-left group cursor-pointer transition-transform active:scale-95 shrink-0"
          title="Tocá el logo para abrir y ver a la Nonna"
        >
          {/* Logo mark: White N on orange background with ladle */}
          <div className="relative">
            <NonnaLogo size="md" className="group-hover:ring-2 group-hover:ring-[#FF5A1F] transition-all" />
          </div>

          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <h1 className="font-display text-2xl lg:text-3xl font-black tracking-tight text-stone-900 group-hover:text-[#FF5A1F] transition-colors">
                Nonna
              </h1>
              <span className="w-1.5 h-1.5 rounded-full bg-[#546538]" />
            </div>
            <p className="text-[10px] lg:text-xs font-semibold text-[#546538] tracking-normal leading-tight mt-0.5">
              Aprovechá todo, no tires nada
            </p>
          </div>
        </button>

        {/* Desktop Alert Banner in Header (middle) */}
        {count > 0 && (
          <div className="hidden lg:flex items-center gap-3 px-4 py-1.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-600 text-white shadow-xs border border-rose-400/40 animate-in fade-in duration-300">
            <span className="w-2 h-2 rounded-full bg-white animate-ping shrink-0" />
            <AlertTriangle className="w-4 h-4 text-white shrink-0" />
            <span className="text-xs font-bold">
              ¡{count === 1 ? '1 alimento vence hoy' : `${count} alimentos vencen hoy`}!
            </span>
            <button
              type="button"
              onClick={onNavigateToRecipes}
              className="text-xs font-extrabold bg-white text-rose-700 hover:bg-rose-50 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>Cocinar con la Nonna</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Right Action: Profile & Kitchen Info */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Desktop Kitchen Profile Pill */}
          <button
            type="button"
            onClick={onOpenProfile}
            className="hidden lg:flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-white hover:bg-stone-50 border border-stone-200/80 shadow-2xs text-stone-800 transition-all cursor-pointer group"
            title="Editar perfil y cocina"
          >
            <div className="w-7 h-7 rounded-full bg-[#FFF0EB] text-[#FF5A1F] flex items-center justify-center font-bold text-xs">
              🍳
            </div>
            <div className="text-left text-xs font-bold leading-tight">
              <span className="text-stone-900 group-hover:text-[#FF5A1F] transition-colors">
                {profileName?.trim() ? profileName.trim() : 'Familia'}
              </span>
              <span className="text-[10px] text-stone-400 block font-normal">
                {items.length} alimentos
              </span>
            </div>
          </button>

          {/* Mobile Profile Avatar Icon */}
          <button
            type="button"
            onClick={onOpenProfile}
            className="lg:hidden w-9 h-9 rounded-full bg-white hover:bg-stone-100 border border-stone-200/80 shadow-2xs flex items-center justify-center text-stone-700 transition-transform active:scale-95 cursor-pointer relative"
            title="Ver perfil y cocina"
          >
            <User className="w-4 h-4 text-stone-700" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-rose-500 border-2 border-white animate-pulse" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
