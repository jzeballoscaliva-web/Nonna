import React, { useState } from 'react';
import { FoodCategory, FoodItem } from '../types';
import { getDateAfterDays, getTodayDateString } from '../utils/expiry';
import { X, Plus, Sparkles } from 'lucide-react';

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: Omit<FoodItem, 'id' | 'addedAt'>) => void;
}

const CATEGORY_OPTIONS: { id: FoodCategory; label: string; emoji: string }[] = [
  { id: 'verduras', label: 'Verduras', emoji: '🥬' },
  { id: 'lacteos', label: 'Lácteos', emoji: '🧀' },
  { id: 'carnes', label: 'Carnes', emoji: '🥩' },
  { id: 'sobras', label: 'Sobras', emoji: '🍲' },
  { id: 'frutas', label: 'Frutas', emoji: '🍎' },
  { id: 'otros', label: 'Otros', emoji: '🍞' },
];

const QUICK_SUGGESTIONS = [
  { name: 'Tomates perita', cat: 'verduras' as FoodCategory, emoji: '🍅', qty: '4 un', days: 3 },
  { name: 'Leche entera', cat: 'lacteos' as FoodCategory, emoji: '🥛', qty: '1 litro', days: 5 },
  { name: 'Pechuga de pollo', cat: 'carnes' as FoodCategory, emoji: '🍗', qty: '500 g', days: 2 },
  { name: 'Queso cremoso', cat: 'lacteos' as FoodCategory, emoji: '🧀', qty: '300 g', days: 4 },
  { name: 'Espinacas frescas', cat: 'verduras' as FoodCategory, emoji: '🥬', qty: '1 atado', days: 2 },
  { name: 'Huevos de campo', cat: 'lacteos' as FoodCategory, emoji: '🥚', qty: '6 un', days: 14 },
];

export const AddFoodModal: React.FC<AddFoodModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FoodCategory>('verduras');
  const [quantity, setQuantity] = useState('2 un');
  const [expiryDate, setExpiryDate] = useState(getDateAfterDays(3));
  const [notes, setNotes] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🥬');

  if (!isOpen) return null;

  const handleSelectQuick = (sug: typeof QUICK_SUGGESTIONS[0]) => {
    setName(sug.name);
    setCategory(sug.cat);
    setQuantity(sug.qty);
    setSelectedEmoji(sug.emoji);
    setExpiryDate(getDateAfterDays(sug.days));
  };

  const handleCategoryChange = (cat: FoodCategory) => {
    setCategory(cat);
    const catObj = CATEGORY_OPTIONS.find((c) => c.id === cat);
    if (catObj) setSelectedEmoji(catObj.emoji);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Shelf mapping
    let shelf: FoodItem['shelf'] = 'top';
    if (category === 'verduras' || category === 'frutas') shelf = 'crisper';
    else if (category === 'carnes') shelf = 'middle';
    else if (name.toLowerCase().includes('leche') || name.toLowerCase().includes('huevo') || name.toLowerCase().includes('salsa')) shelf = 'door';
    else shelf = 'top';

    onAdd({
      name: name.trim(),
      category,
      quantity: quantity.trim() || '1 un',
      expiryDate,
      shelf,
      iconName: category === 'verduras' ? 'spinach' : category === 'lacteos' ? 'cheese' : category === 'carnes' ? 'meat' : 'bowl',
      emoji: selectedEmoji,
      colorAccent: category === 'verduras' ? '#16A34A' : category === 'lacteos' ? '#F59E0B' : '#E11D48',
      notes: notes.trim(),
    });

    // Reset and close
    setName('');
    setNotes('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-food-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200"
    >
      <div 
        tabIndex={-1}
        className="w-full max-w-md bg-white rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-stone-100 max-h-[92vh] overflow-y-auto no-scrollbar focus:outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#546538]">
              Carga manual
            </span>
            <h2 id="add-food-title" className="font-display text-xl font-bold text-stone-900">
              Agregar a la heladera
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick suggestions chips */}
        <div className="py-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#FF5A1F]" />
            <span>Sugerencias rápidas:</span>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {QUICK_SUGGESTIONS.map((sug) => (
              <button
                key={sug.name}
                type="button"
                onClick={() => handleSelectQuick(sug)}
                className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#FAF6EF] hover:bg-[#FFF0EB] border border-stone-200/80 text-xs text-stone-800 flex items-center gap-1.5 transition-colors active:scale-95"
              >
                <span>{sug.emoji}</span>
                <span className="font-medium">{sug.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name & Emoji */}
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Alimento / Producto
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Ej. Tomates perita, Ricotta, Pollo..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] text-sm text-stone-900 bg-[#FCFBF9]"
              />
              <input
                type="text"
                value={selectedEmoji}
                onChange={(e) => setSelectedEmoji(e.target.value)}
                title="Emoji identificador"
                className="w-12 text-center text-xl py-2 rounded-xl border border-stone-200 bg-[#FAF6EF] focus:outline-none"
              />
            </div>
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Categoría
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                    category === cat.id
                      ? 'bg-[#546538] text-white border-[#546538] shadow-xs'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Cantidad estimada
            </label>
            <input
              type="text"
              placeholder="Ej. 2 un, 500g, 1 litro, 1 porción"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] text-sm text-stone-900 bg-[#FCFBF9]"
            />
          </div>

          {/* Expiry Date with shortcuts */}
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Fecha de vencimiento estimada
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              <button
                type="button"
                onClick={() => setExpiryDate(getTodayDateString())}
                className="px-2.5 py-1 text-xs rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-semibold hover:bg-rose-100 transition-colors"
              >
                Vence hoy
              </button>
              <button
                type="button"
                onClick={() => setExpiryDate(getDateAfterDays(2))}
                className="px-2.5 py-1 text-xs rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-semibold hover:bg-amber-100 transition-colors"
              >
                En 2 días
              </button>
              <button
                type="button"
                onClick={() => setExpiryDate(getDateAfterDays(4))}
                className="px-2.5 py-1 text-xs rounded-lg bg-stone-100 border border-stone-200 text-stone-700 font-medium hover:bg-stone-200 transition-colors"
              >
                En 4 días
              </button>
              <button
                type="button"
                onClick={() => setExpiryDate(getDateAfterDays(7))}
                className="px-2.5 py-1 text-xs rounded-lg bg-stone-100 border border-stone-200 text-stone-700 font-medium hover:bg-stone-200 transition-colors"
              >
                En 1 semana
              </button>
            </div>
            <input
              type="date"
              required
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] text-sm text-stone-900 bg-[#FCFBF9]"
            />
          </div>

          {/* Optional Notes */}
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Nota / Ubicación (Opcional)
            </label>
            <input
              type="text"
              placeholder="Ej. En táper cerrado, usar para ensalada"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] text-xs text-stone-900 bg-[#FCFBF9]"
            />
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-sm shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              <span>Guardar en la heladera</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
