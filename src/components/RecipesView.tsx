import React, { useState } from 'react';
import { FoodItem, Recipe } from '../types';
import { getExpiryInfo } from '../utils/expiry';
import { Clock, ChefHat, Check, Plus, Sparkles, X, Flame, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface RecipesViewProps {
  recipes: Recipe[];
  items: FoodItem[];
  onCookRecipe: (recipe: Recipe) => void;
}

export const RecipesView: React.FC<RecipesViewProps> = ({ recipes, items, onCookRecipe }) => {
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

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

  // Sort recipes: recipes rescuing items expiring soon come first!
  const sortedRecipes = [...recipes].sort((a, b) => {
    const statusA = getRecipeStatus(a);
    const statusB = getRecipeStatus(b);
    if (statusA.hasDangerRescues && !statusB.hasDangerRescues) return -1;
    if (!statusA.hasDangerRescues && statusB.hasDangerRescues) return 1;
    return statusB.matchPercentage - statusA.matchPercentage;
  });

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
    setSelectedRecipe(null);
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
          Priorizamos los alimentos que están por vencer para no tirar nada.
        </p>
      </div>

      {/* Recipe Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 pb-8">
        {sortedRecipes.map((recipe) => {
          const status = getRecipeStatus(recipe);
          return (
            <div
              key={recipe.id}
              onClick={() => setSelectedRecipe(recipe)}
              className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-[0.99]"
            >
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

                <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-stone-500 italic truncate max-w-[240px]">
                    {recipe.nonnaSecret.slice(0, 50)}...
                  </span>
                  <span className="text-[#FF5A1F] font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Ver receta <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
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

              {/* Cook Action */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleCook(selectedRecipe)}
                  className="w-full py-3.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-sm shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>¡Cocinada! (Descontar de la heladera)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
