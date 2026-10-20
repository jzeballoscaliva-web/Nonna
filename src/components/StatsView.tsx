import React, { useState } from 'react';
import { StatsData } from '../types';
import { TrendingUp, Leaf, ShieldCheck, Info, Sparkles, Award } from 'lucide-react';

interface StatsViewProps {
  stats: StatsData;
}

export const StatsView: React.FC<StatsViewProps> = ({ stats }) => {
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(0);

  const totalActions = stats.savedThisMonth + stats.wastedThisMonth;
  const efficiencyRate = totalActions > 0 ? Math.round((stats.savedThisMonth / totalActions) * 100) : 100;
  const currentCategory = stats.categories[selectedCategoryIndex] || stats.categories[0];

  return (
    <div className="flex flex-col h-full px-4 lg:px-8 pb-24 pt-2 overflow-y-auto no-scrollbar w-full">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#546538]">
          <TrendingUp className="w-4 h-4" />
          <span>Impacto & Aprovechamiento</span>
        </div>
        <h2 className="font-display text-2xl font-bold text-stone-900 leading-tight">
          Tu heladera en números
        </h2>
        <p className="text-xs text-stone-600 mt-0.5">
          Cada alimento que no tirás suma a tu bolsillo y al planeta.
        </p>
      </div>

      {/* Cuadro destacado: Aprovechaste el X% de tu comida este mes */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#FF5A1F] via-[#FF6E30] to-[#FF8A00] text-white shadow-lg shadow-[#FF5A1F]/20 mb-5 relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/20 shadow-inner">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-white/80 block">
                Balance del mes
              </span>
              <h3 className="font-display text-lg sm:text-xl font-black leading-tight text-white">
                Aprovechaste el {efficiencyRate}% de tu comida este mes
              </h3>
              <p className="text-xs text-white/90 mt-0.5">
                {stats.savedThisMonth} de {totalActions} alimentos salvados del desperdicio.
              </p>
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-center justify-center px-4 py-2 rounded-xl bg-white/15 backdrop-blur-xs border border-white/20 shrink-0">
            <span className="text-2xl font-black">{efficiencyRate}%</span>
            <span className="text-[10px] font-bold text-white/80 uppercase">Aprovechado</span>
          </div>
        </div>
      </div>

      {/* Responsive Grid on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
        {/* Left Column in Desktop */}
        <div className="space-y-4">
          {/* Counter Grid: Salvados vs Desperdiciados */}
          <div className="grid grid-cols-2 gap-3">
            {/* Salvados */}
            <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs">
              <div className="flex items-center justify-between text-xs text-emerald-700 font-bold mb-1">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Alimentos salvados
                </span>
              </div>
              <div className="font-display text-3xl font-black text-stone-900">
                {stats.savedThisMonth}
              </div>
              <span className="text-[11px] text-stone-500 font-medium">
                {efficiencyRate}% de éxito mensual
              </span>
            </div>

            {/* Desperdiciados */}
            <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs">
              <div className="flex items-center justify-between text-xs text-stone-500 font-bold mb-1">
                <span>Desperdiciados</span>
              </div>
              <div className="font-display text-3xl font-black text-rose-600">
                {stats.wastedThisMonth}
              </div>
              <span className="text-[11px] text-stone-400 font-medium">
                ¡Meta: 0 este mes!
              </span>
            </div>
          </div>

          {/* Racha & Impacto Ecológico */}
          <div className="p-4 rounded-2xl bg-[#F0F4E8] border border-[#546538]/20">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🔥</span>
            <div>
              <h4 className="text-sm font-bold text-stone-900">
                Racha de {stats.streakDays} días
              </h4>
              <p className="text-xs text-stone-600">
                Dos semanas consecutivas sin tirar comida
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#546538] bg-white px-2.5 py-1 rounded-full shadow-2xs border border-[#546538]/20">
            ¡Imparable!
          </span>
        </div>

        <div className="pt-2.5 border-t border-[#546538]/15 grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-[#546538]" />
            <div>
              <span className="font-bold text-stone-900 block">{stats.savedKg} kg</span>
              <span className="text-[10px] text-stone-600">Comida salvada</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100 rounded-full w-5 h-5 flex items-center justify-center">
              CO₂
            </span>
            <div>
              <span className="font-bold text-stone-900 block">{stats.avoidedCo2Kg} kg</span>
              <span className="text-[10px] text-stone-600">Huella evitada</span>
            </div>
          </div>
        </div>
      </div>
      </div>
      {/* End of Left Column */}

      {/* Right Column in Desktop: Gráfico de categorías que más se vencen */}
      <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs mb-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800">
              Categorías con mayor riesgo de vencerse
            </h4>
            <p className="text-[11px] text-stone-500">
              Tocá una categoría para ver el tip de conservación
            </p>
          </div>
        </div>

        {/* Bar Chart Representation */}
        <div className="space-y-3 my-2">
          {stats.categories.map((cat, idx) => {
            const isSelected = selectedCategoryIndex === idx;
            return (
              <button
                key={cat.category}
                type="button"
                onClick={() => setSelectedCategoryIndex(idx)}
                className={`w-full text-left p-2 rounded-xl transition-colors ${
                  isSelected ? 'bg-stone-50 ring-1 ring-stone-300' : 'hover:bg-stone-50/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold mb-1">
                  <span className="text-stone-800 flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.label}
                  </span>
                  <span className="text-stone-500">{cat.percentage}% de riesgo</span>
                </div>
                {/* Visual Bar */}
                <div className="w-full h-2.5 rounded-full bg-stone-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${cat.percentage}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Category Nonna Tip */}
        {currentCategory && (
          <div className="mt-3 p-3 rounded-xl bg-[#FAF6EF] border border-[#F3ECE1] flex items-start gap-2.5 text-xs">
            <Info className="w-4 h-4 text-[#546538] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#546538]">
                Consejo de la Nonna para {currentCategory.label}:
              </span>
              <p className="text-stone-700 italic mt-0.5">
                "{currentCategory.nonnaTip}"
              </p>
            </div>
          </div>
        )}
      </div>
      {/* End of Right Column / Grid */}
      </div>
    </div>
  );
};
