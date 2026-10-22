import React, { useState } from 'react';
import { FoodItem } from '../types';
import { FoodItem3D } from './FoodItem3D';
import { Plus, Mic, Camera, Pencil, Sparkles, AlertCircle, AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { getExpiryInfo } from '../utils/expiry';

interface FridgeViewProps {
  items: FoodItem[];
  profileName?: string;
  onSelectItem: (item: FoodItem) => void;
  onOpenAddModal: () => void;
  onOpenVoiceModal: () => void;
  onOpenPhotoModal: () => void;
  onNavigateToRecipes?: () => void;
}

export const FridgeView: React.FC<FridgeViewProps> = ({
  items,
  profileName = 'Familia',
  onSelectItem,
  onOpenAddModal,
  onOpenVoiceModal,
  onOpenPhotoModal,
  onNavigateToRecipes,
}) => {
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);

  // Separate all items into their corresponding shelves
  const topShelfItems = items.filter((i) => i.shelf === 'top');
  const middleShelfItems = items.filter((i) => i.shelf === 'middle');
  const crisperShelfItems = items.filter((i) => i.shelf === 'crisper');
  const doorShelfItems = items.filter((i) => i.shelf === 'door');

  // Items expiring today or overdue
  const expiringTodayItems = items.filter(
    (i) => getExpiryInfo(i.expiryDate).status === 'danger'
  );

  return (
    <div className="flex flex-col h-full">
      {/* Expiry Notification Above the Fridge */}
      <div className="px-3 pt-2.5 pb-1">
        {expiringTodayItems.length > 0 ? (
          <div className="rounded-2xl bg-gradient-to-r from-rose-500 via-rose-600 to-amber-600 text-white p-3 shadow-md border border-rose-400/40 flex items-center justify-between gap-2.5 animate-in fade-in duration-300">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0 animate-pulse text-white shadow-xs">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase font-black tracking-wider text-rose-100">
                    Alerta de vencimiento
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                </div>
                <p className="text-xs font-bold leading-tight truncate mt-0.5">
                  {expiringTodayItems.length === 1
                    ? '¡1 alimento vence hoy!'
                    : `¡${expiringTodayItems.length} alimentos vencen hoy!`}
                  <span className="font-normal opacity-90 ml-1 text-white/95">
                    ({expiringTodayItems.map((i) => i.name).join(', ')})
                  </span>
                </p>
              </div>
            </div>

            {onNavigateToRecipes && (
              <button
                type="button"
                onClick={onNavigateToRecipes}
                className="shrink-0 text-[11px] font-bold bg-white text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-xl shadow-xs flex items-center gap-1 cursor-pointer transition-transform active:scale-95"
              >
                <span>Cocinar</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl bg-orange-50/95 border border-orange-200/90 px-3 py-2 text-[#C2410C] flex items-center justify-between text-xs font-semibold shadow-2xs animate-in fade-in duration-200">
            <div className="flex items-center gap-2 min-w-0 pr-2">
              <Sparkles className="w-4 h-4 text-[#FF5A1F] shrink-0 animate-pulse" />
              <span className="truncate">Heladera vacía · ¡Lista para cargar tus compras!</span>
            </div>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="text-[11px] font-bold bg-[#FF5A1F] text-white px-2.5 py-1 rounded-lg hover:bg-[#E44811] transition-all cursor-pointer shadow-2xs active:scale-95 shrink-0"
            >
              + Cargar
            </button>
          </div>
        ) : (
          <div className="rounded-xl bg-emerald-50/90 border border-emerald-200/80 px-3 py-2 text-emerald-800 flex items-center justify-between text-xs font-semibold shadow-2xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Todo al día · Ningún alimento vence hoy</span>
            </div>
          </div>
        )}
      </div>

      {/* 3D Pixar / Apple Style Retro Orange Refrigerator */}
      <div className="flex-1 px-3 pb-24 lg:pb-12 pt-1 overflow-y-auto no-scrollbar">
        
        {/* Outer Volumetric Retro Orange Cabinet */}
        <div className="relative mx-auto max-w-[360px] sm:max-w-[400px] lg:max-w-[460px] rounded-[38px] p-4 bg-gradient-to-b from-[#FF6B35] via-[#FF5A1F] to-[#E2460B] shadow-[0_24px_50px_-10px_rgba(255,90,31,0.38),_0_4px_16px_rgba(0,0,0,0.12)] border-2 border-orange-300/40 ring-1 ring-white/60">
          
          {/* Top Specular Glint along the curved body */}
          <div className="absolute inset-x-8 top-1 h-3 rounded-full bg-gradient-to-r from-transparent via-white/50 to-transparent blur-[1px] pointer-events-none" />

          {/* Vertical Chrome Handle on the right edge */}
          <div className="absolute -right-2 top-28 bottom-36 w-2.5 rounded-r-md bg-gradient-to-r from-slate-300 via-white to-slate-400 shadow-md border-l border-white/60 hidden sm:block" />

          {/* Top Fridge Crown */}
          <div className="flex items-center justify-between px-2 pb-2 text-[11px] font-bold text-orange-100">
            <div className="flex items-center gap-1.5 min-w-0 pr-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse shrink-0" />
              <span className="text-[10px] font-bold tracking-wider text-white drop-shadow-xs uppercase truncate">
                {profileName?.trim()
                  ? (profileName.trim().toLowerCase().startsWith('heladera de ')
                      ? profileName.trim()
                      : `Heladera de ${profileName.trim()}`)
                  : 'Heladera'}
              </span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-orange-100/90 font-medium shrink-0">
              <Sparkles className="w-3 h-3 text-amber-200" />
              <span>{items.length} alimentos</span>
            </div>
          </div>

          {/* Interior Chamber with Soft Warm Studio Lighting */}
          <div className="relative rounded-[28px] fridge-warm-studio-chamber border border-amber-200/60 overflow-hidden min-h-[470px] flex flex-col justify-between shadow-inner">
            
            {/* Top Warm Studio Ceiling Light Diffuser */}
            <div className="relative z-10 w-full pt-1.5 pb-1 px-4 flex items-center justify-center">
              <div className="w-44 h-2.5 rounded-full bg-gradient-to-r from-amber-100 via-white to-amber-100 shadow-[0_2px_14px_rgba(255,220,150,0.95),_0_0_24px_rgba(255,200,120,0.7)]" />
            </div>

            {/* Estante 1: Superior · Lácteos, Sobras & Quesos */}
            <div className="relative z-10 px-3 pt-1 pb-1">
              <div className="flex items-center justify-between mb-1 px-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900/60">
                  Estante Superior · Lácteos & Sobras
                </span>
              </div>

              {/* Items Row */}
              <div className="min-h-[76px] flex items-end justify-around gap-2 px-1 pb-1">
                {topShelfItems.length > 0 ? (
                  topShelfItems.map((item) => (
                    <FoodItem3D key={item.id} item={item} onClick={onSelectItem} />
                  ))
                ) : (
                  <div className="py-4 text-center w-full">
                    <span className="text-[11px] text-amber-800/40 italic font-medium">
                      Estante libre
                    </span>
                  </div>
                )}
              </div>

              {/* Pixar 3D Glass Shelf Slab with Metal Front Lip */}
              <div className="relative w-full">
                <div className="h-2.5 rounded-md pixar-glass-shelf w-full" />
                <div className="h-1 rounded-b-md shelf-metal-lip w-full -mt-0.5" />
                <div className="absolute inset-x-3 -bottom-2 h-2 bg-amber-950/10 blur-[3px] rounded-full pointer-events-none" />
              </div>
            </div>

            {/* Estante 2: Medio · Carnes & Proteínas */}
            <div className="relative z-10 px-3 pt-2 pb-1">
              <div className="flex items-center justify-between mb-1 px-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900/60">
                  Estante Medio · Carnes & Proteínas
                </span>
              </div>

              {/* Items Row */}
              <div className="min-h-[76px] flex items-end justify-around gap-2 px-1 pb-1">
                {middleShelfItems.length > 0 ? (
                  middleShelfItems.map((item) => (
                    <FoodItem3D key={item.id} item={item} onClick={onSelectItem} />
                  ))
                ) : (
                  <div className="py-4 text-center w-full">
                    <span className="text-[11px] text-amber-800/40 italic font-medium">
                      Estante libre
                    </span>
                  </div>
                )}
              </div>

              {/* Pixar 3D Glass Shelf Slab with Metal Front Lip */}
              <div className="relative w-full">
                <div className="h-2.5 rounded-md pixar-glass-shelf w-full" />
                <div className="h-1 rounded-b-md shelf-metal-lip w-full -mt-0.5" />
                <div className="absolute inset-x-3 -bottom-2 h-2 bg-amber-950/10 blur-[3px] rounded-full pointer-events-none" />
              </div>
            </div>

            {/* Estante 3: Puerta / Huevos & Bebidas */}
            <div className="relative z-10 px-3 pt-2 pb-1">
              <div className="flex items-center justify-between mb-1 px-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900/60">
                  Bandeja Puerta · Huevos & Bebidas
                </span>
              </div>

              <div className="min-h-[66px] flex items-end justify-around gap-2 px-1 pb-1">
                {doorShelfItems.length > 0 ? (
                  doorShelfItems.map((item) => (
                    <FoodItem3D key={item.id} item={item} onClick={onSelectItem} size="compact" />
                  ))
                ) : (
                  <div className="py-3 text-center w-full">
                    <span className="text-[11px] text-amber-800/40 italic font-medium">
                      Sin bebidas o huevos
                    </span>
                  </div>
                )}
              </div>

              {/* Translucent Guard Rail with Metallic Lip */}
              <div className="h-2 rounded-sm bg-gradient-to-r from-amber-200/50 via-white/80 to-amber-200/50 border-t border-white shadow-2xs w-full" />
            </div>

            {/* Estante 4 / Cajón Crisper Inferior: Frutas & Verduras Frescas */}
            <div className="relative z-10 p-3 pt-2">
              <div className="rounded-2xl bg-gradient-to-b from-emerald-500/15 via-emerald-500/8 to-amber-100/50 p-2.5 border border-emerald-400/50 backdrop-blur-md shadow-[0_8px_20px_rgba(16,185,129,0.12)_inset]">
                
                {/* Crisper Header & Humidity Control */}
                <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-emerald-500/20 text-[10px]">
                  <span className="font-bold text-[#546538] flex items-center gap-1.5">
                    <span>🥬</span>
                    <span>Cajón Crisper · Frutas & Verduras</span>
                  </span>
                  <span className="font-mono text-[9px] text-emerald-900 bg-emerald-100/90 border border-emerald-300/80 px-2 py-0.5 rounded-full font-bold shadow-2xs">
                    Humedad 95%
                  </span>
                </div>

                {/* Crisper Items */}
                <div className="min-h-[76px] flex items-end justify-around gap-2 py-1">
                  {crisperShelfItems.length > 0 ? (
                    crisperShelfItems.map((item) => (
                      <FoodItem3D key={item.id} item={item} onClick={onSelectItem} />
                    ))
                  ) : (
                    <div className="py-4 text-center w-full">
                      <span className="text-[11px] text-emerald-800/50 italic font-medium">
                        Cajón vacío · Cargá tus verduras
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Fridge Kickplate & Status */}
          <div className="flex items-center justify-between pt-2.5 px-2">
            <span className="text-[10px] text-orange-100 font-medium">
              Aura: 🟢 Fresco · 🟡 1-3 días · 🔴 Vence hoy
            </span>
            {expiringTodayItems.length > 0 && (
              <span className="text-[10px] font-black text-white bg-rose-600/90 px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1 animate-pulse">
                <AlertCircle className="w-3 h-3" />
                {expiringTodayItems.length} por vencer
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Backdrop for Add Menu */}
      {isAddMenuOpen && (
        <div
          onClick={() => setIsAddMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/35 backdrop-blur-[2px] transition-opacity animate-in fade-in duration-200"
          aria-hidden="true"
        />
      )}

      {/* Floating Action: Unified Orange Button with + & 3 Options (Manual, Audio, Foto) */}
      <div className="fixed bottom-20 inset-x-0 lg:bottom-8 lg:inset-x-auto lg:right-24 z-40 flex flex-col items-center lg:items-end justify-center pointer-events-none px-4">
        {/* Speed Dial Menu with 3 Options */}
        {isAddMenuOpen && (
          <div className="mb-3 w-full max-w-xs bg-white rounded-3xl p-3 shadow-[0_18px_45px_rgba(0,0,0,0.25)] border border-orange-100 pointer-events-auto animate-in fade-in slide-in-from-bottom-4 zoom-in-95 duration-200">
            <div className="px-2 py-1 mb-1.5 border-b border-stone-100 flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#FF5A1F]">
                Agregar alimento
              </span>
              <span className="text-[10px] text-stone-400 font-medium">
                Elegí una opción
              </span>
            </div>

            <div className="space-y-1">
              {/* Option 1: Manual */}
              <button
                type="button"
                onClick={() => {
                  setIsAddMenuOpen(false);
                  onOpenAddModal();
                }}
                className="w-full p-2.5 rounded-2xl flex items-center gap-3 hover:bg-orange-50/80 active:bg-orange-100 text-left transition-colors cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-orange-100 text-[#FF5A1F] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                  <Pencil className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-xs text-stone-900 group-hover:text-[#FF5A1F] transition-colors leading-tight">
                    Carga manual
                  </p>
                  <p className="text-[10px] text-stone-500 mt-0.5 truncate">
                    Escribir nombre, cantidad y fecha
                  </p>
                </div>
              </button>

              {/* Option 2: Audio */}
              <button
                type="button"
                onClick={() => {
                  setIsAddMenuOpen(false);
                  onOpenVoiceModal();
                }}
                className="w-full p-2.5 rounded-2xl flex items-center gap-3 hover:bg-emerald-50/80 active:bg-emerald-100 text-left transition-colors cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#546538]/15 text-[#546538] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                  <Mic className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-xs text-stone-900 group-hover:text-[#546538] transition-colors leading-tight">
                    Por audio
                  </p>
                  <p className="text-[10px] text-stone-500 mt-0.5 truncate">
                    Decíselo a la Nonna por voz
                  </p>
                </div>
              </button>

              {/* Option 3: Foto */}
              <button
                type="button"
                onClick={() => {
                  setIsAddMenuOpen(false);
                  onOpenPhotoModal();
                }}
                className="w-full p-2.5 rounded-2xl flex items-center gap-3 hover:bg-amber-50/80 active:bg-amber-100 text-left transition-colors cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                  <Camera className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-xs text-stone-900 group-hover:text-amber-700 transition-colors leading-tight">
                    Por foto
                  </p>
                  <p className="text-[10px] text-stone-500 mt-0.5 truncate">
                    Escanear ticket, bolsa o alimentos
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* The Orange Button with + Sign */}
        <button
          type="button"
          onClick={() => setIsAddMenuOpen((prev) => !prev)}
          aria-label={isAddMenuOpen ? 'Cerrar menú de agregar alimento' : 'Agregar alimento (Manual, Audio o Foto)'}
          title="Agregar alimento"
          className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-[0_10px_28px_rgba(255,90,31,0.45)] border-2 border-white ring-4 ring-[#FF5A1F]/20 transition-all transform active:scale-95 cursor-pointer pointer-events-auto ${
            isAddMenuOpen
              ? 'bg-stone-800 hover:bg-stone-900 ring-stone-400/30'
              : 'bg-[#FF5A1F] hover:bg-[#E44811] hover:scale-105'
          }`}
        >
          <Plus
            className={`w-7 h-7 stroke-[2.5] transition-transform duration-300 ${
              isAddMenuOpen ? 'rotate-45' : 'rotate-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
};
