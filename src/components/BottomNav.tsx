import React from 'react';
import { ChefHat, TrendingUp, Sparkles, AlertCircle } from 'lucide-react';

export type ActiveTab = 'fridge' | 'recipes' | 'stats';

interface BottomNavProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  recipesRescueCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  recipesRescueCount = 0,
}) => {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF6EF]/95 backdrop-blur-lg border-t border-[#EFE7D8] shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
      <div className="max-w-md mx-auto grid grid-cols-3 h-18 px-3">
        {/* Tab 1: Heladera */}
        <button
          type="button"
          onClick={() => onChangeTab('fridge')}
          className={`flex flex-col items-center justify-center gap-1 transition-all duration-200 cursor-pointer active:scale-95 ${
            activeTab === 'fridge' ? 'text-[#FF5A1F]' : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <div className="relative">
            {/* Custom 3D Fridge icon */}
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                activeTab === 'fridge'
                  ? 'bg-[#FFF0EB] border border-[#FF5A1F]/30 scale-105'
                  : 'bg-transparent'
              }`}
            >
              <span className="text-lg select-none">❄️</span>
            </div>
          </div>
          <span
            className={`text-[11px] font-bold tracking-tight ${
              activeTab === 'fridge' ? 'text-[#FF5A1F]' : 'text-stone-500 font-medium'
            }`}
          >
            Heladera
          </span>
          {activeTab === 'fridge' && (
            <span className="w-4 h-0.5 rounded-full bg-[#FF5A1F] -mt-0.5" />
          )}
        </button>

        {/* Tab 2: Recetas */}
        <button
          type="button"
          onClick={() => onChangeTab('recipes')}
          className={`flex flex-col items-center justify-center gap-1 transition-all duration-200 cursor-pointer active:scale-95 relative ${
            activeTab === 'recipes' ? 'text-[#FF5A1F]' : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <div className="relative">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                activeTab === 'recipes'
                  ? 'bg-[#FFF0EB] border border-[#FF5A1F]/30 scale-105'
                  : 'bg-transparent'
              }`}
            >
              <ChefHat
                className={`w-5 h-5 ${
                  activeTab === 'recipes' ? 'stroke-[2.5] text-[#FF5A1F]' : 'stroke-[1.8]'
                }`}
              />
            </div>
            {recipesRescueCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-extrabold animate-pulse shadow-xs">
                {recipesRescueCount}
              </span>
            )}
          </div>
          <span
            className={`text-[11px] font-bold tracking-tight ${
              activeTab === 'recipes' ? 'text-[#FF5A1F]' : 'text-stone-500 font-medium'
            }`}
          >
            Recetas
          </span>
          {activeTab === 'recipes' && (
            <span className="w-4 h-0.5 rounded-full bg-[#FF5A1F] -mt-0.5" />
          )}
        </button>

        {/* Tab 3: Estadísticas */}
        <button
          type="button"
          onClick={() => onChangeTab('stats')}
          className={`flex flex-col items-center justify-center gap-1 transition-all duration-200 cursor-pointer active:scale-95 ${
            activeTab === 'stats' ? 'text-[#FF5A1F]' : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <div className="relative">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                activeTab === 'stats'
                  ? 'bg-[#FFF0EB] border border-[#FF5A1F]/30 scale-105'
                  : 'bg-transparent'
              }`}
            >
              <TrendingUp
                className={`w-5 h-5 ${
                  activeTab === 'stats' ? 'stroke-[2.5] text-[#FF5A1F]' : 'stroke-[1.8]'
                }`}
              />
            </div>
          </div>
          <span
            className={`text-[11px] font-bold tracking-tight ${
              activeTab === 'stats' ? 'text-[#FF5A1F]' : 'text-stone-500 font-medium'
            }`}
          >
            Estadísticas
          </span>
          {activeTab === 'stats' && (
            <span className="w-4 h-0.5 rounded-full bg-[#FF5A1F] -mt-0.5" />
          )}
        </button>
      </div>
    </nav>
  );
};
