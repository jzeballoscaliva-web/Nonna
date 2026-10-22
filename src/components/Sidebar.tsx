import React, { useState } from 'react';
import { ChefHat, TrendingUp, Sparkles, Plus, Mic, Camera, Pencil, AlertTriangle, MessageCircle, BookOpen } from 'lucide-react';
import { ActiveTab } from './BottomNav';

interface SidebarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  recipesRescueCount?: number;
  itemsCount: number;
  expiringCount: number;
  onOpenNonnaChat: () => void;
  onOpenAddModal: () => void;
  onOpenVoiceModal: () => void;
  onOpenPhotoModal: () => void;
  onOpenOnboarding?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onChangeTab,
  recipesRescueCount = 0,
  itemsCount,
  expiringCount,
  onOpenNonnaChat,
  onOpenAddModal,
  onOpenVoiceModal,
  onOpenPhotoModal,
  onOpenOnboarding,
}) => {
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);

  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 sticky top-[57px] h-[calc(100vh-57px)] bg-[#FAF6EF] border-r border-[#EFE7D8] z-20 select-none overflow-y-auto no-scrollbar p-3.5">
      {/* Navigation Section */}
      <div className="space-y-1.5">
        <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
          Navegación
        </div>

        {/* 1. Heladera */}
        <button
          type="button"
          onClick={() => onChangeTab('fridge')}
          className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
            activeTab === 'fridge'
              ? 'bg-[#FF5A1F] text-white shadow-md shadow-[#FF5A1F]/20'
              : 'text-stone-700 hover:bg-stone-100/80 active:bg-stone-200/60'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-lg">❄️</span>
            <span>Heladera</span>
          </div>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-bold ${
              activeTab === 'fridge'
                ? 'bg-white/20 text-white'
                : 'bg-stone-200/80 text-stone-600'
            }`}
          >
            {itemsCount}
          </span>
        </button>

        {/* 2. Recetas */}
        <button
          type="button"
          onClick={() => onChangeTab('recipes')}
          className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
            activeTab === 'recipes'
              ? 'bg-[#FF5A1F] text-white shadow-md shadow-[#FF5A1F]/20'
              : 'text-stone-700 hover:bg-stone-100/80 active:bg-stone-200/60'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <ChefHat className={`w-5 h-5 ${activeTab === 'recipes' ? 'text-white' : 'text-[#FF5A1F]'}`} />
            <span>Recetas</span>
          </div>
          {recipesRescueCount > 0 ? (
            <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black animate-pulse shadow-xs">
              {recipesRescueCount} salvar
            </span>
          ) : (
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                activeTab === 'recipes' ? 'bg-white/20 text-white' : 'bg-stone-200/80 text-stone-600'
              }`}
            >
              Cociná
            </span>
          )}
        </button>

        {/* 3. Estadísticas */}
        <button
          type="button"
          onClick={() => onChangeTab('stats')}
          className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer ${
            activeTab === 'stats'
              ? 'bg-[#FF5A1F] text-white shadow-md shadow-[#FF5A1F]/20'
              : 'text-stone-700 hover:bg-stone-100/80 active:bg-stone-200/60'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <TrendingUp className={`w-5 h-5 ${activeTab === 'stats' ? 'text-white' : 'text-[#546538]'}`} />
            <span>Estadísticas</span>
          </div>
          <span
            className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
              activeTab === 'stats' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            Impacto
          </span>
        </button>
      </div>

      {/* Quick Add Food Section in Sidebar */}
      <div className="mt-6 pt-5 border-t border-[#EFE7D8]/80">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-stone-400">
          Cargar alimentos
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
            className="w-full py-2.5 px-3.5 rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E2460B] hover:from-[#E2460B] hover:to-[#C63805] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-[#FF5A1F]/25 transition-all cursor-pointer active:scale-98"
          >
            <Plus className={`w-4 h-4 transition-transform duration-200 ${isAddMenuOpen ? 'rotate-45' : ''}`} />
            <span>+ Agregar alimento</span>
          </button>

          {/* Quick Add Menu Dropdown */}
          {isAddMenuOpen && (
            <div className="mt-2 p-2 bg-white rounded-2xl border border-stone-200 shadow-xl space-y-1 animate-in fade-in slide-in-from-top-2 duration-150">
              <button
                type="button"
                onClick={() => {
                  setIsAddMenuOpen(false);
                  onOpenAddModal();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-stone-50 text-stone-700 font-semibold text-xs transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-orange-50 text-[#FF5A1F] flex items-center justify-center">
                  <Pencil className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="block font-bold text-stone-900 leading-none">Carga manual</span>
                  <span className="text-[10px] text-stone-500">Nombre, fecha y estante</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAddMenuOpen(false);
                  onOpenVoiceModal();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-stone-50 text-stone-700 font-semibold text-xs transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Mic className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="block font-bold text-stone-900 leading-none">Por voz</span>
                  <span className="text-[10px] text-stone-500">Dictale a la Nonna</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAddMenuOpen(false);
                  onOpenPhotoModal();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-stone-50 text-stone-700 font-semibold text-xs transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Camera className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="block font-bold text-stone-900 leading-none">Por foto</span>
                  <span className="text-[10px] text-stone-500">Ticket o heladera</span>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Expiry Warning Box in Sidebar */}
      {expiringCount > 0 && (
        <div className="mt-4 p-3 rounded-2xl bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-200 text-rose-900 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 mb-1">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{expiringCount} {expiringCount === 1 ? 'vence hoy' : 'vencen hoy'}</span>
          </div>
          <p className="text-[11px] text-stone-600 leading-snug">
            Cociná las recetas sugeridas para salvarlos.
          </p>
          <button
            type="button"
            onClick={() => onChangeTab('recipes')}
            className="mt-2 text-xs font-bold text-[#FF5A1F] hover:text-[#E44811] flex items-center gap-1 cursor-pointer"
          >
            <span>Ver recetas</span>
            <span className="text-xs">→</span>
          </button>
        </div>
      )}

      {/* Guía de la app & Nonna Chat */}
      <div className="mt-auto pt-4 space-y-2">
        {onOpenOnboarding && (
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="w-full p-2.5 rounded-2xl bg-amber-50/80 hover:bg-amber-100 border border-amber-200/80 text-left transition-colors cursor-pointer flex items-center gap-2.5 group"
          >
            <div className="w-7 h-7 rounded-xl bg-[#FF5A1F] text-white flex items-center justify-center text-xs shrink-0 shadow-2xs">
              <BookOpen className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-stone-900 group-hover:text-[#FF5A1F] transition-colors leading-tight">
                Guía de la app
              </p>
              <p className="text-[10px] text-stone-500 leading-none mt-0.5 truncate">
                Cómo usar Nonna
              </p>
            </div>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenNonnaChat}
          className="w-full p-3 rounded-2xl bg-white hover:bg-stone-50 border border-stone-200/80 shadow-2xs text-left group transition-all cursor-pointer flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-xl bg-[#FFF0EB] text-[#FF5A1F] flex items-center justify-center shrink-0">
            <MessageCircle className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-stone-900 group-hover:text-[#FF5A1F] transition-colors leading-tight">
              Hablá con la Nonna
            </p>
            <p className="text-[10px] text-stone-500 leading-none mt-0.5">
              Consejos & recetas
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
};
