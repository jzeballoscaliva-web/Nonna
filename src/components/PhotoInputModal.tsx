import React, { useState, useRef } from 'react';
import { FoodItem, FoodCategory } from '../types';
import { getDateAfterDays } from '../utils/expiry';
import {
  Camera,
  Upload,
  X,
  Sparkles,
  Check,
  RotateCcw,
  Receipt,
  ShoppingBag,
  Plus,
  Trash2,
  Calendar,
} from 'lucide-react';

interface PhotoInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMultiple: (items: Omit<FoodItem, 'id' | 'addedAt'>[]) => void;
}

interface DetectedItem {
  id: string;
  name: string;
  category: FoodCategory;
  quantity: string;
  expiryDays: number;
  emoji: string;
  selected: boolean;
}

const PRESET_SCANS: {
  title: string;
  icon: string;
  subtitle: string;
  imageSample: string;
  items: Omit<DetectedItem, 'id' | 'selected'>[];
}[] = [
  {
    title: 'Ticket de compra',
    icon: '🧾',
    subtitle: 'Verdulería & Supermercado',
    imageSample: 'https://images.unsplash.com/photo-1554415707-9e4966a604f7?auto=format&fit=crop&w=600&q=80',
    items: [
      { name: 'Tomates perita', category: 'verduras', quantity: '1 kg', expiryDays: 4, emoji: '🍅' },
      { name: 'Palta Hass', category: 'frutas', quantity: '3 un', expiryDays: 5, emoji: '🥑' },
      { name: 'Queso cremoso', category: 'lacteos', quantity: '400 g', expiryDays: 6, emoji: '🧀' },
      { name: 'Leche entera', category: 'lacteos', quantity: '1 litro', expiryDays: 5, emoji: '🥛' },
    ],
  },
  {
    title: 'Bolsa de verdulería',
    icon: '🥬',
    subtitle: 'Verduras y frutas frescas',
    imageSample: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=600&q=80',
    items: [
      { name: 'Espinacas frescas', category: 'verduras', quantity: '1 atado', expiryDays: 3, emoji: '🥬' },
      { name: 'Zanahorias', category: 'verduras', quantity: '500 g', expiryDays: 8, emoji: '🥕' },
      { name: 'Manzanas rojas', category: 'frutas', quantity: '4 un', expiryDays: 7, emoji: '🍎' },
    ],
  },
  {
    title: 'Carnicería y lácteos',
    icon: '🥩',
    subtitle: 'Proteínas y refrigerados',
    imageSample: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=600&q=80',
    items: [
      { name: 'Pechuga de pollo', category: 'carnes', quantity: '700 g', expiryDays: 2, emoji: '🍗' },
      { name: 'Ricotta fresca', category: 'lacteos', quantity: '350 g', expiryDays: 3, emoji: '🥣' },
      { name: 'Huevos de campo', category: 'lacteos', quantity: '6 un', expiryDays: 14, emoji: '🥚' },
    ],
  },
];

export const PhotoInputModal: React.FC<PhotoInputModalProps> = ({
  isOpen,
  onClose,
  onAddMultiple,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [detectedItems, setDetectedItems] = useState<DetectedItem[]>([]);
  const [newItemName, setNewItemName] = useState('');

  if (!isOpen) return null;

  const handleReset = () => {
    setImagePreview(null);
    setIsScanning(false);
    setDetectedItems([]);
    setNewItemName('');
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const startAnalysis = (imageSrc: string, itemsToLoad: Omit<DetectedItem, 'id' | 'selected'>[]) => {
    setImagePreview(imageSrc);
    setIsScanning(true);
    setDetectedItems([]);

    setTimeout(() => {
      setIsScanning(false);
      setDetectedItems(
        itemsToLoad.map((item, idx) => ({
          ...item,
          id: `det-${Date.now()}-${idx}`,
          selected: true,
        }))
      );
    }, 1200);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      // Default detected items when taking any live photo
      const genericDetected: Omit<DetectedItem, 'id' | 'selected'>[] = [
        { name: 'Tomates frescos', category: 'verduras', quantity: '2 un', expiryDays: 4, emoji: '🍅' },
        { name: 'Queso rallado', category: 'lacteos', quantity: '1 sobre', expiryDays: 7, emoji: '🧀' },
        { name: 'Pechuga o carne', category: 'carnes', quantity: '500 g', expiryDays: 2, emoji: '🥩' },
      ];
      startAnalysis(src, genericDetected);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPreset = (preset: typeof PRESET_SCANS[0]) => {
    startAnalysis(preset.imageSample, preset.items);
  };

  const toggleItemSelection = (id: string) => {
    setDetectedItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, selected: !i.selected } : i))
    );
  };

  const updateItemQty = (id: string, qty: string) => {
    setDetectedItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i))
    );
  };

  const updateItemName = (id: string, name: string) => {
    setDetectedItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, name } : i))
    );
  };

  const deleteItem = (id: string) => {
    setDetectedItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleAddExtraItem = () => {
    if (!newItemName.trim()) return;
    const newItem: DetectedItem = {
      id: `det-${Date.now()}`,
      name: newItemName.trim(),
      category: 'otros',
      quantity: '1 un',
      expiryDays: 3,
      emoji: '🥫',
      selected: true,
    };
    setDetectedItems((prev) => [...prev, newItem]);
    setNewItemName('');
  };

  const handleConfirmAdd = () => {
    const selected = detectedItems.filter((i) => i.selected && i.name.trim().length > 0);
    if (selected.length === 0) return;

    const formattedItems: Omit<FoodItem, 'id' | 'addedAt'>[] = selected.map((item) => {
      let shelf: FoodItem['shelf'] = 'top';
      if (item.category === 'verduras' || item.category === 'frutas') shelf = 'crisper';
      else if (item.category === 'carnes') shelf = 'middle';
      else if (item.name.toLowerCase().includes('leche') || item.name.toLowerCase().includes('huevo')) shelf = 'door';

      return {
        name: item.name.trim(),
        category: item.category,
        quantity: item.quantity.trim() || '1 un',
        expiryDate: getDateAfterDays(item.expiryDays),
        shelf,
        iconName: item.category === 'verduras' ? 'spinach' : item.category === 'lacteos' ? 'cheese' : item.category === 'carnes' ? 'meat' : 'bowl',
        emoji: item.emoji,
        colorAccent: item.category === 'verduras' ? '#16A34A' : item.category === 'lacteos' ? '#F59E0B' : '#E11D48',
        notes: 'Cargado mediante escaneo de foto',
      };
    });

    onAddMultiple(formattedItems);
    handleClose();
  };

  const selectedCount = detectedItems.filter((i) => i.selected).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between bg-[#FAF6EF]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#FF5A1F]/10 border border-[#FF5A1F]/20 flex items-center justify-center text-[#FF5A1F]">
              <Camera className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-stone-900 leading-tight">
                Cargar por foto
              </h3>
              <p className="text-[11px] text-stone-500 font-medium">
                Escaneá tickets, alimentos o compras con la cámara
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar"
            className="w-8 h-8 rounded-full bg-white hover:bg-stone-100 text-stone-500 flex items-center justify-center border border-stone-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-4">
          
          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* When no image selected yet */}
          {!imagePreview && (
            <div className="space-y-4">
              {/* Camera Dropzone CTA */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="group border-2 border-dashed border-[#FF5A1F]/40 hover:border-[#FF5A1F] bg-orange-50/40 hover:bg-orange-50/80 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3"
              >
                <div className="w-14 h-14 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                  <Camera className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-stone-900">
                    Tomar foto o subir imagen
                  </h4>
                  <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">
                    Apuntá a un ticket de compra, al changuito o a los alimentos sobre la mesada
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5A1F] bg-white px-3 py-1.5 rounded-full shadow-2xs border border-orange-200">
                  <Upload className="w-3.5 h-3.5" />
                  Abrir cámara / Galería
                </span>
              </div>

              {/* Presets / Demo Scans */}
              <div>
                <p className="text-xs font-bold text-stone-600 mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>O probá un escaneo de ejemplo:</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {PRESET_SCANS.map((preset) => (
                    <button
                      key={preset.title}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className="p-3 rounded-2xl border border-stone-200 bg-stone-50 hover:bg-orange-50/60 hover:border-orange-200 text-left transition-all cursor-pointer group"
                    >
                      <div className="text-2xl mb-1.5">{preset.icon}</div>
                      <p className="text-xs font-bold text-stone-800 group-hover:text-[#FF5A1F] transition-colors leading-tight">
                        {preset.title}
                      </p>
                      <p className="text-[10px] text-stone-500 mt-0.5 line-clamp-1">
                        {preset.subtitle}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* When image is selected & analyzing */}
          {imagePreview && (
            <div className="space-y-4">
              {/* Photo preview with scanning overlay */}
              <div className="relative rounded-2xl overflow-hidden border border-stone-200 bg-black/5 aspect-video flex items-center justify-center">
                <img
                  src={imagePreview}
                  alt="Escaneo de alimentos"
                  className="w-full h-full object-cover"
                />

                {isScanning && (
                  <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white backdrop-blur-[1px]">
                    {/* Animated Laser line */}
                    <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#FF5A1F] to-transparent shadow-[0_0_12px_#FF5A1F] animate-bounce" />
                    <div className="bg-stone-900/80 px-4 py-2 rounded-full border border-orange-400/50 flex items-center gap-2 shadow-lg">
                      <Sparkles className="w-4 h-4 text-orange-400 animate-spin" />
                      <span className="text-xs font-bold">Identificando alimentos...</span>
                    </div>
                  </div>
                )}

                {!isScanning && (
                  <div className="absolute top-2 right-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-2.5 py-1 rounded-full bg-black/60 hover:bg-black/80 text-white text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer backdrop-blur-xs"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Otra foto</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Detected Items Result */}
              {!isScanning && detectedItems.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-stone-700">
                      Alimentos identificados ({selectedCount} de {detectedItems.length})
                    </span>
                    <span className="text-[11px] text-[#546538] font-semibold">
                      Tocá para editar o desmarcar
                    </span>
                  </div>

                  <div className="space-y-2">
                    {detectedItems.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-2xl border transition-all flex items-center gap-3 ${
                          item.selected
                            ? 'bg-orange-50/50 border-orange-200'
                            : 'bg-stone-50 border-stone-200 opacity-60'
                        }`}
                      >
                        {/* Checkbox */}
                        <button
                          type="button"
                          onClick={() => toggleItemSelection(item.id)}
                          className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                            item.selected
                              ? 'bg-[#FF5A1F] text-white'
                              : 'border-2 border-stone-300 bg-white'
                          }`}
                        >
                          {item.selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </button>

                        {/* Emoji */}
                        <span className="text-xl shrink-0">{item.emoji}</span>

                        {/* Name and Qty input */}
                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateItemName(item.id, e.target.value)}
                            className="w-full text-xs font-bold text-stone-800 bg-transparent border-b border-transparent hover:border-stone-300 focus:border-[#FF5A1F] focus:outline-none"
                            placeholder="Nombre del alimento"
                          />
                          <div className="flex items-center gap-2 mt-0.5">
                            <input
                              type="text"
                              value={item.quantity}
                              onChange={(e) => updateItemQty(item.id, e.target.value)}
                              className="text-[11px] text-stone-500 bg-transparent border-b border-transparent hover:border-stone-300 focus:border-[#FF5A1F] focus:outline-none w-20"
                              placeholder="Cantidad"
                            />
                            <span className="text-[10px] text-stone-400">·</span>
                            <span className="text-[10px] text-orange-700 font-medium flex items-center gap-0.5">
                              <Calendar className="w-2.5 h-2.5" />
                              Vence en {item.expiryDays}d
                            </span>
                          </div>
                        </div>

                        {/* Delete button */}
                        <button
                          type="button"
                          onClick={() => deleteItem(item.id)}
                          className="text-stone-400 hover:text-rose-600 p-1 transition-colors cursor-pointer"
                          title="Quitar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add manual item to scanned list */}
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddExtraItem();
                        }
                      }}
                      placeholder="¿Faltó algo? Escribilo acá..."
                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:border-[#FF5A1F]"
                    />
                    <button
                      type="button"
                      onClick={handleAddExtraItem}
                      disabled={!newItemName.trim()}
                      className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 disabled:opacity-40 text-stone-700 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Sumar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-600 font-bold text-xs hover:bg-stone-100 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          {detectedItems.length > 0 && !isScanning ? (
            <button
              type="button"
              onClick={handleConfirmAdd}
              disabled={selectedCount === 0}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>Guardar {selectedCount} en la heladera</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Tomar o elegir foto</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
