import React from 'react';
import { FoodItem } from '../types';
import { getExpiryInfo } from '../utils/expiry';
import { CheckCircle2, Trash2, X, Clock, Calendar, Sparkles, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FoodDetailModalProps {
  item: FoodItem | null;
  onClose: () => void;
  onConsume: (itemId: string) => void;
  onDiscard: (itemId: string) => void;
}

export const FoodDetailModal: React.FC<FoodDetailModalProps> = ({
  item,
  onClose,
  onConsume,
  onDiscard,
}) => {
  if (!item) return null;

  const expiry = getExpiryInfo(item.expiryDate);

  const handleConsume = () => {
    // Fire confetti celebration
    try {
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#FF5A1F', '#546538', '#10B981', '#F59E0B'],
      });
    } catch {
      // ignore
    }
    onConsume(item.id);
  };

  const getPreservationTip = (cat: string) => {
    switch (cat) {
      case 'verduras':
        return 'Guardalas con una servilleta de papel absorbente en el cajón inferior para que la humedad no las pudra.';
      case 'lacteos':
        return 'Mantenelos siempre bien tapados en los estantes superiores o medios, lejos de la puerta.';
      case 'carnes':
        return 'Guardalas en la zona más fría (abajo de todo). Si no las cocinás en 48hs, llevalas al freezer en porciones.';
      case 'sobras':
        return 'Dejalas enfriar tapadas antes de guardar. Consumilas dentro de los 3 días o freezalas.';
      default:
        return 'Mantené los recipientes bien sellados para evitar mezcla de olores y contaminación cruzada.';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-detail-title"
      className="lg:hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200"
    >
      <div 
        tabIndex={-1}
        className="w-full max-w-sm bg-white rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-slate-100 transform transition-all focus:outline-none"
      >
        {/* Header with close button */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider font-bold text-[#546538]">
              Detalle del alimento
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Center 3D Preview & Aura */}
        <div className="flex flex-col items-center py-5">
          <div className="relative mb-3">
            {/* Pulsing aura ring */}
            <div
              className={`absolute inset-0 rounded-3xl ${
                expiry.status === 'danger'
                  ? 'aura-red-pulse'
                  : expiry.status === 'warning'
                  ? 'ring-2 ring-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.5)]'
                  : 'ring-2 ring-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.45)]'
              }`}
              style={{ margin: '-4px' }}
            />
            {/* Visual block */}
            <div className="relative z-10 w-24 h-24 rounded-3xl bg-gradient-to-b from-[#FFF5EE] to-[#FDE8DF] border border-orange-200/60 shadow-lg flex items-center justify-center text-5xl">
              <span className="select-none drop-shadow-md">{item.emoji}</span>
            </div>
          </div>

          <h3 id="food-detail-title" className="font-display text-2xl font-bold text-slate-900 text-center">
            {item.name}
          </h3>
          <p className="text-sm font-semibold text-[#FF5A1F] mt-0.5">
            {item.quantity} · {item.category.toUpperCase()}
          </p>

          {/* Expiry Pill */}
          <div
            className={`mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold ${expiry.badgeBg} ${expiry.textColor} border border-current/20`}
          >
            {expiry.status === 'danger' ? (
              <AlertCircle className="w-3.5 h-3.5 animate-bounce" />
            ) : (
              <Clock className="w-3.5 h-3.5" />
            )}
            <span>{expiry.label} ({item.expiryDate})</span>
          </div>
        </div>

        {/* Metadata info cards */}
        <div className="space-y-2.5 bg-[#FAF6EF] p-3.5 rounded-2xl border border-stone-200/50 mb-5">
          <div className="flex items-center justify-between text-xs text-stone-600">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              Ingresado en la heladera:
            </span>
            <span className="font-medium text-stone-800">{item.addedAt}</span>
          </div>
          {item.notes && (
            <div className="text-xs text-stone-600 border-t border-stone-200/50 pt-2">
              <span className="font-semibold text-stone-700">Nota: </span>
              {item.notes}
            </div>
          )}
          <div className="text-xs text-[#546538] border-t border-stone-200/50 pt-2 flex items-start gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#546538]" />
            <span className="leading-snug italic">
              <strong>Tip de la Nonna:</strong> {getPreservationTip(item.category)}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleConsume}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#546538] hover:bg-[#3E4B28] text-white font-semibold text-sm shadow-md transition-all active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>¡Lo comí!</span>
          </button>
          <button
            type="button"
            onClick={() => onDiscard(item.id)}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-stone-100 hover:bg-rose-50 text-stone-600 hover:text-rose-600 font-semibold text-sm transition-all active:scale-95"
          >
            <Trash2 className="w-4 h-4" />
            <span>Desechar</span>
          </button>
        </div>
      </div>
    </div>
  );
};
