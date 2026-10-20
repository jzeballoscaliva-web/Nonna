import React, { useState } from 'react';
import { FoodItem } from '../types';
import { X, Check, Utensils, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CheckFridgeExitModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: FoodItem[];
  onConsumeItems: (itemIds: string[]) => void;
}

export const CheckFridgeExitModal: React.FC<CheckFridgeExitModalProps> = ({
  isOpen,
  onClose,
  items,
  onConsumeItems,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customInput, setCustomInput] = useState('');

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    if (selectedIds.length > 0) {
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.65 },
          colors: ['#FF5A1F', '#546538', '#10B981', '#F59E0B'],
        });
      } catch {
        // ignore
      }
      onConsumeItems(selectedIds);
    }
    setSelectedIds([]);
    setCustomInput('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fridge-exit-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200"
    >
      <div 
        tabIndex={-1}
        className="w-full max-w-sm bg-white rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-stone-100 max-h-[90vh] overflow-y-auto no-scrollbar focus:outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#FFF0EB] flex items-center justify-center text-[#FF5A1F]">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#FF5A1F] block leading-none">
                Control diario de la heladera
              </span>
              <h2 id="fridge-exit-title" className="font-display text-lg font-bold text-stone-900 leading-tight">
                ¿Qué sacaste hoy?
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-stone-600 mt-3 mb-3 leading-relaxed">
          Marcá los alimentos que consumiste para descontarlos de tu heladera y sumarlos a tus alimentos salvados:
        </p>

        {/* Current Fridge Items to select */}
        <div className="space-y-1.5 my-3 max-h-56 overflow-y-auto no-scrollbar">
          {items.length > 0 ? (
            items.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleSelect(item.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFF0EB] border-[#FF5A1F] text-stone-900 shadow-2xs'
                      : 'bg-[#FCFBF9] border-stone-200/80 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">{item.emoji}</span>
                    <div className="text-left">
                      <span className="block font-bold">{item.name}</span>
                      <span className="text-[10px] text-stone-400 font-medium">
                        {item.quantity} · {item.category}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                      isSelected
                        ? 'bg-[#FF5A1F] border-[#FF5A1F] text-white shadow-xs'
                        : 'border-stone-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })
          ) : (
            <div className="py-6 text-center text-xs text-stone-400">
              No tenés alimentos registrados en la heladera.
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-2 border-t border-stone-100">
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleConfirm}
            className="w-full py-3 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] disabled:opacity-40 text-white font-bold text-sm shadow-md shadow-orange-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {selectedIds.length === 0
                ? 'Seleccioná qué consumiste'
                : `Marcar ${selectedIds.length} como consumido${selectedIds.length > 1 ? 's' : ''}`}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 font-semibold text-xs transition-colors cursor-pointer"
          >
            No saqué nada hoy
          </button>
        </div>
      </div>
    </div>
  );
};
