import React, { useState, useMemo } from 'react';
import { FoodItem, Recipe } from '../types';
import { getExpiryInfo } from '../utils/expiry';
import {
  Clock,
  ChefHat,
  Check,
  Plus,
  Sparkles,
  X,
  Flame,
  ArrowRight,
  Search,
  Camera,
  Share2,
  Utensils,
  Filter,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ShareDishModal } from './ShareDishModal';

interface RecipesViewProps {
  recipes: Recipe[];
  items: FoodItem[];
  onCookRecipe: (recipe: Recipe) => void;
  showToast?: (msg: string) => void;
}

export const RecipesView: React.FC<RecipesViewProps> = ({
  recipes,
  items,
  onCookRecipe,
  showToast,
}) => {
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [sharingRecipe, setSharingRecipe] = useState<Recipe | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFridgeFood, setSelectedFridgeFood] = useState<string | null>(null);

  // Compute matched ingredients dynamically based on fridge contents
  const getRecipeStatus = (recipe: Recipe) => {
    let availableCount = 0;
    const rescues: { name: string; isDanger: boolean }[] = [];

    const enrichedIngredients = recipe.ingredients.map((ing) => {
      // Find matching item in user's fridge by name similarity
      const foundItem = items.find((item) => {
        const itemLower = item.name.toLowerCase();
        const ingLower = ing.name.toLowerCase();
        return (
          itemLower.includes(ingLower) ||
          ingLower.includes(itemLower) ||
          (ing.linkedItemId && item.id === ing.linkedItemId)
        );
      });

      const isAvailable = Boolean(foundItem);
      if (isAvailable) {
        availableCount++;
        const exp = getExpiryInfo(foundItem!.expiryDate);
        rescues.push({
          name: foundItem!.name,
          isDanger: exp.status === 'danger' || exp.status === 'warning',
        });
      }

      return {
        ...ing,
        isAvailable,
        linkedItemId: foundItem?.id,
      };
    });

    const totalCount = recipe.ingredients.length;
    const matchPercentage = Math.round((availableCount / totalCount) * 100);
    const hasDangerRescues = rescues.some((r) => r.isDanger);

    return {
      enrichedIngredients,
      availableCount,
      totalCount,
      matchPercentage,
      rescues,
      hasDangerRescues,
    };
  };

  // Filter & sort recipes
  const filteredAndSortedRecipes = useMemo(() => {
    return recipes
      .filter((recipe) => {
        // 1. Text search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = recipe.title.toLowerCase().includes(q);
          const matchSubtitle = recipe.subtitle.toLowerCase().includes(q);
          const matchSecret = recipe.nonnaSecret.toLowerCase().includes(q);
          const matchIngredient = recipe.ingredients.some((ing) =>
            ing.name.toLowerCase().includes(q)
          );
          if (!matchTitle && !matchSubtitle && !matchSecret && !matchIngredient) {
            return false;
          }
        }

        // 2. Fridge food filter
        if (selectedFridgeFood) {
          const foodLower = selectedFridgeFood.toLowerCase().trim();
          const hasFood = recipe.ingredients.some((ing) => {
            const ingLower = ing.name.toLowerCase();
            return ingLower.includes(foodLower) || foodLower.includes(ingLower);
          });
          if (!hasFood) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const statusA = getRecipeStatus(a);
        const statusB = getRecipeStatus(b);
        if (statusA.hasDangerRescues && !statusB.hasDangerRescues) return -1;
        if (!statusA.hasDangerRescues && statusB.hasDangerRescues) return 1;
        return statusB.matchPercentage - statusA.matchPercentage;
      });
  }, [recipes, items, searchQuery, selectedFridgeFood]);

  const handleCook = (recipe: Recipe) => {
    try {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#FF5A1F', '#546538', '#F59E0B', '#10B981'],
      });
    } catch {
      // ignore
    }
    onCookRecipe(recipe);
    setSelectedRecipe(null);
    // Automatically offer to take a photo and share the freshly cooked meal!
    setSharingRecipe(recipe);
  };

  return (
    <div className="flex flex-col h-full w-full px-4 lg:px-8 pb-24 pt-2 overflow-y-auto no-scrollbar">
      
      {/* Intro Header */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#546538]">
          <ChefHat className="w-4 h-4" />
          <span>La cocina de la Nonna</span>
        </div>
        <h2 className="font-display text-2xl font-bold text-stone-900 leading-tight">
          Recetas con lo que tenés
        </h2>
        <p className="text-xs text-stone-600 mt-1">
          Elegí con qué alimento de tu heladera cocinar o buscá cualquier receta para aprovechar todo.
        </p>
      </div>

      {/* SEARCH BAR & FRIDGE FOOD SELECTOR */}
      <div className="mb-6 p-4 rounded-3xl bg-white border border-[#EFE7D8] shadow-xs space-y-3.5">
        
        {/* Text Search Input */}
        <div className="relative w-full">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscá por receta o ingrediente (ej. espinaca, pollo, tarta, fideos)..."
            className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-stone-50 border border-stone-200/90 text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#FF5A1F] focus:ring-2 focus:ring-orange-100 focus:outline-none transition-all shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1 rounded-full hover:bg-stone-200 transition-colors cursor-pointer"
              title="Borrar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* FRIDGE FOOD SELECTOR CHIPS */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-[#FF5A1F]" />
              <span>Cocinar con alimentos de tu heladera:</span>
            </span>

            {selectedFridgeFood && (
              <button
                type="button"
                onClick={() => setSelectedFridgeFood(null)}
                className="text-[10px] font-bold text-[#FF5A1F] hover:underline cursor-pointer"
              >
                Limpiar filtro
              </button>
            )}
          </div>

          {items.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {/* Option: Todos */}
              <button
                type="button"
                onClick={() => setSelectedFridgeFood(null)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedFridgeFood === null
                    ? 'bg-[#546538] text-white shadow-xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                ✨ Todos ({items.length})
              </button>

              {/* Items currently in fridge */}
              {items.map((item) => {
                const isSelected = selectedFridgeFood?.toLowerCase() === item.name.toLowerCase();
                const exp = getExpiryInfo(item.expiryDate);
                const isUrgent = exp.status === 'danger' || exp.status === 'warning';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setSelectedFridgeFood(null);
                      } else {
                        setSelectedFridgeFood(item.name);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                      isSelected
                        ? 'bg-[#FF5A1F] text-white shadow-xs ring-2 ring-[#FF5A1F]/30 scale-102'
                        : isUrgent
                        ? 'bg-rose-50 text-rose-800 border border-rose-300 hover:bg-rose-100'
                        : 'bg-white text-stone-700 border border-stone-200/90 hover:bg-stone-50'
                    }`}
                  >
                    <span>{item.emoji || '🥗'}</span>
                    <span>{item.name}</span>
                    {isUrgent && (
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-orange-50/60 border border-orange-200/60 text-[11px] text-[#C2410C] flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
              <span>
                Tu heladera está vacía. Podés buscar cualquier receta en el buscador o cargar alimentos en tu heladera.
              </span>
            </div>
          )}
        </div>

        {/* Active filter summary pill */}
        {(selectedFridgeFood || searchQuery) && (
          <div className="pt-1 flex items-center justify-between text-[11px] text-stone-500 border-t border-stone-100">
            <span>
              {filteredAndSortedRecipes.length === 1
                ? '1 receta encontrada'
                : `${filteredAndSortedRecipes.length} recetas encontradas`}
              {selectedFridgeFood && (
                <span className="font-bold text-[#FF5A1F] ml-1">
                  con "{selectedFridgeFood}"
                </span>
              )}
            </span>

            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedFridgeFood(null);
              }}
              className="text-[10px] text-stone-400 hover:text-stone-700 underline cursor-pointer"
            >
              Restablecer todo
            </button>
          </div>
        )}
      </div>

      {/* Empty Search State */}
      {filteredAndSortedRecipes.length === 0 && (
        <div className="p-8 text-center bg-white rounded-3xl border border-stone-200/80 my-4 space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-orange-50 text-[#FF5A1F] flex items-center justify-center text-3xl mx-auto shadow-inner">
            🍲
          </div>
          <div>
            <h4 className="font-display text-base font-bold text-stone-900">
              No encontramos recetas con esos criterios
            </h4>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
              Probá borrando el texto de búsqueda o seleccionando otro alimento de tu heladera.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedFridgeFood(null);
            }}
            className="py-2 px-4 rounded-xl bg-[#546538] hover:bg-[#3E4B28] text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
          >
            Ver todas las recetas
          </button>
        </div>
      )}

      {/* Recipe Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 pb-8">
        {filteredAndSortedRecipes.map((recipe) => {
          const status = getRecipeStatus(recipe);
          return (
            <div
              key={recipe.id}
              onClick={() => setSelectedRecipe(recipe)}
              className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-[0.99] flex flex-col justify-between"
            >
              <div>
                {/* Recipe Real Photography Banner */}
                <div className="relative h-44 w-full overflow-hidden bg-stone-100">
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                  {/* Priority rescue badge */}
                  {status.hasDangerRescues && (
                    <div className="absolute top-3 left-3 bg-rose-600/90 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm animate-pulse">
                      <Flame className="w-3.5 h-3.5 fill-current" />
                      <span>¡Salva lo que vence hoy!</span>
                    </div>
                  )}

                  {/* Match percentage meter */}
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-full border border-white/20">
                    {status.availableCount}/{status.totalCount} ingredientes
                  </div>

                  {/* Title inside hero for high contrast */}
                  <div className="absolute bottom-3 inset-x-3 text-white">
                    <h3 className="font-display text-lg font-bold leading-tight drop-shadow-sm">
                      {recipe.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-stone-200 mt-1 font-medium">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {recipe.timeMinutes} min
                      </span>
                      <span>·</span>
                      <span>{recipe.difficulty}</span>
                      <span>·</span>
                      <span>{recipe.servings} porciones</span>
                    </div>
                  </div>
                </div>

                {/* Ingredients breakdown */}
                <div className="p-3.5 bg-white">
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-600 mb-2">
                    <span>Ingredientes que tenés:</span>
                    <span className="text-[#546538] font-bold">
                      {status.matchPercentage}% en tu heladera
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {status.enrichedIngredients.map((ing, i) => (
                      <span
                        key={i}
                        className={`text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 font-medium border ${
                          ing.isAvailable
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200/80 font-semibold'
                            : 'bg-stone-50 text-stone-400 border-stone-200 line-through decoration-stone-300'
                        }`}
                      >
                        {ing.isAvailable ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Plus className="w-3 h-3 text-stone-400" />
                        )}
                        <span>{ing.name}</span>
                      </span>
                    ))}
                  </div>

                  <p className="mt-2.5 text-xs text-stone-500 italic line-clamp-2">
                    "{recipe.nonnaSecret}"
                  </p>
                </div>
              </div>

              {/* Bottom Quick Action Bar on Card */}
              <div className="p-3 bg-stone-50/70 border-t border-stone-100 flex items-center justify-between gap-2">
                {/* Secondary: Quick Share button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSharingRecipe(recipe);
                  }}
                  className="py-1.5 px-2.5 rounded-xl bg-white hover:bg-orange-50 border border-stone-200/80 hover:border-[#FF5A1F]/30 text-stone-700 hover:text-[#FF5A1F] text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs active:scale-95"
                  title="Sacarle una foto y compartirla"
                >
                  <Camera className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>Compartir plato</span>
                </button>

                <span className="text-[#FF5A1F] font-bold text-xs flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Ver receta <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="recipe-modal-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200"
        >
          <div 
            tabIndex={-1}
            className="w-full max-w-md sm:max-w-xl bg-white rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-stone-100 max-h-[92vh] overflow-y-auto no-scrollbar focus:outline-none"
          >
            {/* Header Image */}
            <div className="relative h-52 w-full">
              <img
                src={selectedRecipe.imageUrl}
                alt={selectedRecipe.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedRecipe(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center backdrop-blur-md hover:bg-black/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 inset-x-4 text-white">
                <span className="text-[11px] uppercase tracking-wider font-bold text-amber-300">
                  {selectedRecipe.difficulty} · {selectedRecipe.timeMinutes} minutos
                </span>
                <h2 id="recipe-modal-title" className="font-display text-2xl font-bold leading-tight">
                  {selectedRecipe.title}
                </h2>
              </div>
            </div>

            <div className="p-5 space-y-5">
              {/* Secret of Nonna */}
              <div className="p-3.5 rounded-2xl bg-[#FFF8EE] border border-amber-200/80 flex items-start gap-3">
                <span className="text-2xl select-none">👵🏼</span>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
                    El consejo de la Nonna
                  </h4>
                  <p className="text-xs text-stone-700 font-medium italic mt-0.5 leading-relaxed">
                    "{selectedRecipe.nonnaSecret}"
                  </p>
                </div>
              </div>

              {/* Ingredients List */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800 mb-2">
                  Ingredientes necesarios
                </h4>
                <div className="space-y-1.5">
                  {getRecipeStatus(selectedRecipe).enrichedIngredients.map((ing, i) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between p-2 rounded-xl text-xs font-medium ${
                        ing.isAvailable
                          ? 'bg-emerald-50 text-emerald-900 border border-emerald-200/60'
                          : 'bg-stone-50 text-stone-500 border border-stone-200/60'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {ing.isAvailable ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 font-bold" />
                        ) : (
                          <span className="w-3.5 h-3.5 rounded-full border border-stone-300" />
                        )}
                        <span>{ing.name}</span>
                      </span>
                      <span className="font-semibold text-stone-700">{ing.amount}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Steps */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800 mb-2">
                  Preparación paso a paso
                </h4>
                <div className="space-y-2.5">
                  {selectedRecipe.steps.map((step, idx) => (
                    <div key={idx} className="flex gap-3 text-xs leading-relaxed text-stone-700">
                      <span className="w-5 h-5 rounded-full bg-[#546538] text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p>{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cook Action & Photo Share buttons */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleCook(selectedRecipe)}
                  className="w-full py-3.5 rounded-2xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-sm shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>¡Cocinada! (Descontar de la heladera)</span>
                </button>

                {/* Sacarle una foto y compartirla */}
                <button
                  type="button"
                  onClick={() => {
                    const rec = selectedRecipe;
                    setSelectedRecipe(null);
                    setSharingRecipe(rec);
                  }}
                  className="w-full py-2.5 rounded-2xl bg-white hover:bg-orange-50 border border-[#FF5A1F]/30 text-[#FF5A1F] font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-2xs"
                >
                  <Camera className="w-4 h-4" />
                  <span>Sacarle una foto a este plato y compartirlo</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SHARE DISH PHOTO MODAL */}
      <ShareDishModal
        isOpen={Boolean(sharingRecipe)}
        onClose={() => setSharingRecipe(null)}
        recipe={sharingRecipe}
        items={items}
        showToast={showToast}
      />
    </div>
  );
};
