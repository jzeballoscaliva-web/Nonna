import React from 'react';
import { X, ChefHat, MessageCircle, Heart, Sparkles, BookOpen } from 'lucide-react';

interface NonnaStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenChat: () => void;
}

export const NonnaStoryModal: React.FC<NonnaStoryModalProps> = ({
  isOpen,
  onClose,
  onOpenChat,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="nonna-story-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="w-full max-w-sm bg-[#FAF6EF] rounded-[32px] shadow-2xl border-2 border-stone-200 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        
        {/* Header with Close */}
        <div className="px-5 pt-4 pb-2 flex items-center justify-between border-b border-[#F0E6D6]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full overflow-hidden border border-[#FF5A1F] bg-[#F1EBDB] flex items-center justify-center shrink-0">
              <img
                src="/src/assets/images/regenerated_image_1792495523925.png"
                alt="Nonna"
                className="w-full h-full object-cover select-none"
              />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#546538]">
              Conocé a la Nonna
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white hover:bg-stone-100 text-stone-600 flex items-center justify-center border border-stone-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto no-scrollbar space-y-4 text-center">
          
          {/* Big Beautiful Illustration of the Abuelita */}
          <div className="relative mx-auto w-36 h-36 rounded-full overflow-hidden border-4 border-[#FF5A1F] shadow-[0_12px_30px_rgba(255,90,31,0.25)] bg-[#F1EBDB] group">
            <img
              src="/src/assets/images/regenerated_image_1792495523925.png"
              alt="Cara de la abuelita Nonna"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            {/* Online badge */}
            <span className="absolute bottom-1 right-3 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white shadow-xs" />
          </div>

          <div>
            <h2 id="nonna-story-title" className="font-display text-2xl font-black text-stone-900 tracking-tight">
              Nonna María
            </h2>
            <p className="text-xs font-semibold text-[#546538] flex items-center justify-center gap-1.5 mt-0.5">
              <ChefHat className="w-3.5 h-3.5 text-[#FF5A1F]" />
              <span>El alma y secreto de tu cocina</span>
            </p>
          </div>

          {/* Philosophy Quote */}
          <div className="p-3.5 rounded-2xl bg-white border border-[#EBE2D2] shadow-2xs text-left">
            <p className="font-display italic text-stone-800 text-xs leading-relaxed">
              &ldquo;En esta casa no se tira nada, tesoro. Un tomate arrugado hace la mejor salsa pomodoro, y las verduras de ayer son el relleno de los ñoquis de hoy.&rdquo;
            </p>
            <span className="block text-right text-[10px] font-bold text-[#FF5A1F] mt-1.5">
              — La Nonna
            </span>
          </div>

          {/* Nonna's Golden Rules */}
          <div className="space-y-2 text-left">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#FF5A1F]" />
              <span>Los 3 mandamientos de la Nonna:</span>
            </h4>
            <div className="space-y-1.5 text-xs text-stone-700">
              <div className="flex items-start gap-2 p-2 rounded-xl bg-white/70 border border-stone-200/60">
                <span className="text-[#FF5A1F] font-black text-sm">1.</span>
                <span><strong>Mirá y olé:</strong> Las fechas son una guía. Tu nariz y tus ojos son el mejor termómetro.</span>
              </div>
              <div className="flex items-start gap-2 p-2 rounded-xl bg-white/70 border border-stone-200/60">
                <span className="text-[#FF5A1F] font-black text-sm">2.</span>
                <span><strong>Orden estratégico:</strong> Lo que vence primero va adelante y a la altura de los ojos.</span>
              </div>
              <div className="flex items-start gap-2 p-2 rounded-xl bg-white/70 border border-stone-200/60">
                <span className="text-[#FF5A1F] font-black text-sm">3.</span>
                <span><strong>Todo se transforma:</strong> Pan duro a tostadas, sobras de arroz a croquetas crocantes.</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenChat();
              }}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E2460B] hover:from-[#E2460B] hover:to-[#C83802] text-white font-bold text-xs shadow-md shadow-orange-500/25 flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Preguntarle algo a la Nonna</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 text-stone-600 hover:text-stone-800 text-xs font-semibold"
            >
              Volver a la cocina
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
