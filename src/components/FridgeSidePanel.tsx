import React from 'react';
import { FoodItem, Recipe } from '../types';
import { getExpiryInfo } from '../utils/expiry';
import { Clock, ChefHat, CheckCircle2, Trash2, X, Sparkles, AlertTriangle, ArrowRight, Flame, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FridgeSidePanelProps {
  selectedItem: FoodItem | null;
  items: FoodItem[];
  recipes: Recipe[];
  onClearSelectedItem: () => void;
  onConsumeItem: (itemId: string) => void;
  onDiscardItem: (itemId: string) => void;
  onCookRecipe: (recipe: Recipe) => void;
  onNavigateToRecipes: () => void;
  onSelectItem: (item: FoodItem) => void;
}

export const FridgeSidePanel: React.FC<FridgeSidePanelProps> = ({
  selectedItem,
  items,
  recipes,
  onClearSelectedItem,
  onConsumeItem,
  onDiscardItem,
  onCookRecipe,
  onNavigateToRecipes,
  onSelectItem,
}) => {
  // Preservation advice by category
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

  // Compute matched ingredients dynamically
  const getRecipeStatus = (recipe: Recipe) => {
    let availableCount = 0;
    const rescues: { name: string; isDanger: boolean }[] = [];

    recipe.ingredients.forEach((ing) => {
      const foundItem = items.find((item) => {
        const itemLower = item.name.toLowerCase();
        const ingLower = ing.name.toLowerCase();
        return itemLower.includes(ingLower) || ingLower.includes(itemLower);
      });

      if (foundItem) {
        availableCount++;
        const exp = getExpiryInfo(foundItem.expiryDate);
        rescues.push({
          name: foundItem.name,
          isDanger: exp.status === 'danger' || exp.status === 'warning',
        });
      }
    });

    const totalCount = recipe.ingredients.length;
    const matchPercentage = Math.round((availableCount / totalCount) * 100);
    const hasDangerRescues = rescues.some((r) => r.isDanger);

    return {
      availableCount,
      totalCount,
      matchPercentage,
      rescues,
      hasDangerRescues,
    };
  };

  // Recommended recipes sorted by rescues & matching %
  const recommendedRecipes = [...recipes]
    .map((recipe) => ({ recipe, status: getRecipeStatus(recipe) }))
    .sort((a, b) => {
      if (a.status.hasDangerRescues && !b.status.hasDangerRescues) return -1;
      if (!a.status.hasDangerRescues && b.status.hasDangerRescues) return 1;
      return b.status.matchPercentage - a.status.matchPercentage;
    })
    .slice(0, 3);

  // Expiring items
  const expiringItems = items.filter(
    (item) => getExpiryInfo(item.expiryDate).status === 'danger' || getExpiryInfo(item.expiryDate).status === 'warning'
  );

  const handleConsume = (id: string) => {
    try {
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#FF5A1F', '#546538', '#10B981', '#F59E0B'],
      });
    } catch {
      // ignore
    }
    onConsumeItem(id);
    onClearSelectedItem();
  };

  const handleCook = (recipe: Recipe) => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF5A1F', '#546538', '#F59E0B', '#10B981'],
      });
    } catch {
      // ignore
    }
    onCookRecipe(recipe);
  };

  return (
    <div className="flex flex-col gap-5 h-full overflow-y-auto no-scrollbar pr-1">
      {/* 1. Selected Item Detail Panel (if an item is selected) */}
      {selectedItem ? (
        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-md animate-in fade-in duration-200 relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FF5A1F]" />
              <span className="text-xs uppercase tracking-wider font-bold text-[#546538]">
                Detalle del alimento
              </span>
            </div>
            <button
              type="button"
              onClick={onClearSelectedItem}
              className="text-stone-400 hover:text-stone-700 p-1.5 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
              title="Cerrar detalle"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="py-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#FFF0EB] border border-[#FF5A1F]/20 flex items-center justify-center text-4xl shadow-inner shrink-0">
                {selectedItem.emoji || '🥗'}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-stone-100 text-stone-600">
                    {selectedItem.category}
                  </span>
                  <span className="text-[10px] font-semibold text-stone-400">
                    Estante: {selectedItem.shelf}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-stone-900 leading-tight truncate">
                  {selectedItem.name}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Cantidad: {selectedItem.quantity}
                </p>
              </div>
            </div>

            {/* Expiry Status Card */}
            {(() => {
              const expiry = getExpiryInfo(selectedItem.expiryDate);
              const isDanger = expiry.status === 'danger';
              const isWarning = expiry.status === 'warning';

              return (
                <div
                  className={`mt-4 p-3.5 rounded-2xl border flex items-center justify-between ${
                    isDanger
                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                      : isWarning
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isDanger ? (
                      <span className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold text-xs shrink-0 animate-pulse">
                        ⚠️
                      </span>
                    ) : (
                      <span className="w-8 h-8 rounded-xl bg-white/80 flex items-center justify-center font-bold text-xs shrink-0">
                        🗓️
                      </span>
                    )}
                    <div>
                      <p className="text-xs font-bold leading-tight">
                        {expiry.label}
                      </p>
                      <p className="text-[11px] opacity-80 leading-snug">
                        Fecha: {selectedItem.expiryDate}
                      </p>
                    </div>
                  </div>
                  {isDanger && (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-1 rounded-full bg-rose-600 text-white shadow-xs">
                      ¡Consumir hoy!
                    </span>
                  )}
                </div>
              );
            })()}

            {/* Preservation Tip */}
            <div className="mt-3.5 p-3 rounded-2xl bg-amber-50/70 border border-amber-200/60 text-stone-800">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Consejo de la Nonna</span>
              </div>
              <p className="text-xs text-stone-700 leading-relaxed italic">
                "{getPreservationTip(selectedItem.category)}"
              </p>
            </div>

            {/* Actions */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleConsume(selectedItem.id)}
                className="col-span-2 py-3 px-4 rounded-2xl bg-[#546538] hover:bg-[#3E4B28] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-98"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>¡Lo consumí! (Salvar)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onDiscardItem(selectedItem.id);
                  onClearSelectedItem();
                }}
                className="py-2.5 px-3 rounded-2xl border border-rose-200 hover:bg-rose-50 text-rose-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Descartar</span>
              </button>

              <button
                type="button"
                onClick={onNavigateToRecipes}
                className="py-2.5 px-3 rounded-2xl border border-[#FF5A1F]/30 bg-[#FFF0EB] hover:bg-[#FFE3D6] text-[#FF5A1F] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ChefHat className="w-3.5 h-3.5" />
                <span>Ver recetas</span>
              </button>
            </div>
          </div>
        </div>
      ) : items.length === 0 ? (
        /* Empty fridge prompt */
        <div className="bg-white/80 rounded-3xl p-5 border border-stone-200/70 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF0EB] text-[#FF5A1F] mx-auto flex items-center justify-center text-2xl mb-2.5 shadow-inner">
            ❄️
          </div>
          <h4 className="font-display text-base font-bold text-stone-900 leading-tight">
            Tu heladera está vacía
          </h4>
          <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">
            ¡Lista para empezar! Tocá el botón (+) para cargar tus alimentos de forma manual, por voz o por foto de ticket.
          </p>
        </div>
      ) : (
        /* Prompt when no item is selected */
        <div className="bg-white/80 rounded-3xl p-5 border border-stone-200/70 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF0EB] text-[#FF5A1F] mx-auto flex items-center justify-center text-2xl mb-2.5 shadow-inner">
            👆
          </div>
          <h4 className="font-display text-base font-bold text-stone-900 leading-tight">
            Seleccioná un alimento
          </h4>
          <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">
            Hacé click en cualquier ingrediente de la heladera para ver consejos de conservación, recetas asociadas o marcarlo como consumido.
          </p>
        </div>
      )}

      {/* 2. Recetas recomendadas para salvar comida */}
      <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <ChefHat className="w-4 h-4 text-[#FF5A1F]" />
            <h3 className="font-display text-base font-bold text-stone-900">
              Recetas sugeridas
            </h3>
          </div>
          <button
            type="button"
            onClick={onNavigateToRecipes}
            className="text-xs font-bold text-[#FF5A1F] hover:text-[#E44811] flex items-center gap-1 cursor-pointer"
          >
            <span>Ver todas</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-3">
          {recommendedRecipes.map(({ recipe, status }) => (
            <div
              key={recipe.id}
              className="p-3 rounded-2xl border border-stone-200/70 hover:border-orange-200 hover:bg-orange-50/30 transition-all flex items-center gap-3 group"
            >
              <img
                src={recipe.imageUrl}
                alt={recipe.title}
                className="w-16 h-16 rounded-xl object-cover shrink-0 shadow-2xs group-hover:scale-105 transition-transform"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  {status.hasDangerRescues && (
                    <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[9px] font-black uppercase flex items-center gap-0.5">
                      <Flame className="w-2.5 h-2.5 fill-current" />
                      Salva hoy
                    </span>
                  )}
                  <span className="text-[10px] font-bold text-[#546538]">
                    {status.matchPercentage}% en heladera
                  </span>
                </div>
                <h4 className="font-bold text-xs text-stone-900 truncate">
                  {recipe.title}
                </h4>
                <div className="flex items-center gap-2 text-[10px] text-stone-500 mt-0.5">
                  <span className="flex items-center gap-0.5">
                    <Clock className="w-3 h-3" />
                    {recipe.timeMinutes}m
                  </span>
                  <span>·</span>
                  <span>{recipe.difficulty}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCook(recipe)}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs shadow-xs transition-transform active:scale-95 cursor-pointer"
                title="Cocinar esta receta y descontar ingredientes"
              >
                Cocinar
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Alimentos por vencer pronto (Chips) */}
      {expiringItems.length > 0 && (
        <div className="bg-gradient-to-br from-rose-50 to-orange-50 rounded-3xl p-4.5 border border-rose-200/80 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 mb-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Alimentos con atención urgente</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {expiringItems.map((item) => {
              const exp = getExpiryInfo(item.expiryDate);
              const isSelected = selectedItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-white text-stone-800 border border-rose-200 hover:border-rose-400'
                  }`}
                >
                  <span>{item.emoji || '🥗'}</span>
                  <span>{item.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : exp.status === 'danger'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {exp.daysRemaining === 0 ? 'Hoy' : `${exp.daysRemaining}d`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Sabiduría de la Nonna */}
      <div className="bg-[#FAF6EF] rounded-3xl p-4 border border-[#EFE7D8] flex items-start gap-3">
        <span className="text-2xl shrink-0">👵</span>
        <div className="text-xs text-stone-700 leading-relaxed">
          <p className="font-bold text-stone-900 mb-0.5">El lema de la Nonna:</p>
          <p className="italic text-stone-600">
            "Si sobra pan, salen tostadas o budín; si sobran verduras, sale tarta o sopa. En esta cocina todo se transforma."
          </p>
        </div>
      </div>
    </div>
  );
};
