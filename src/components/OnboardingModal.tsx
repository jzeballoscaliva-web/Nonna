import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Check,
  Sparkles,
  ArrowRight,
  Utensils,
  ShieldAlert,
  Heart,
  ShoppingCart,
  Calendar,
  Clock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  UserPreferences,
  FoodPreference,
  FoodRestriction,
  SpecialDiet,
  ShoppingCategory,
  ShoppingFrequency,
  ShoppingDay,
} from '../types';
import { DEFAULT_USER_PREFERENCES } from '../data/mockData';
import { NonnaLogo } from './NonnaLogo';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPreferences?: UserPreferences;
  onSavePreferences?: (prefs: UserPreferences) => void;
  isEditing?: boolean;
}

const FOOD_PREFERENCES: {
  value: FoodPreference;
  title: string;
  desc: string;
  emoji: string;
}[] = [
  {
    value: 'Como cualquier cosa',
    title: 'Como cualquier cosa',
    desc: 'Carnes, verduras, pastas, pescados... ¡Todo me viene bien!',
    emoji: '🥩',
  },
  {
    value: 'Vegetariano',
    title: 'Vegetariano',
    desc: 'Sin carnes ni pescados. Consumo lácteos y huevos.',
    emoji: '🥗',
  },
  {
    value: 'Vegano',
    title: 'Vegano',
    desc: '100% de origen vegetal. Cero productos de origen animal.',
    emoji: '🌱',
  },
  {
    value: 'Pescetariano',
    title: 'Pescetariano',
    desc: 'Vegetales, legumbres y pescados o mariscos.',
    emoji: '🐟',
  },
];

const RESTRICTIONS: { value: FoodRestriction; emoji: string }[] = [
  { value: 'Sin gluten (celíaco)', emoji: '🌾' },
  { value: 'Sin lactosa', emoji: '🥛' },
  { value: 'Apto embarazadas', emoji: '🤰' },
  { value: 'Diabetes', emoji: '🩸' },
  { value: 'Sin frutos secos', emoji: '🥜' },
  { value: 'Sin huevo', emoji: '🥚' },
  { value: 'Sin mariscos', emoji: '🦐' },
  { value: 'Bajo en sodio / hipertensión', emoji: '🧂' },
  { value: 'Ninguna', emoji: '✨' },
];

const SPECIAL_DIETS: { value: SpecialDiet; emoji: string; subtitle: string }[] = [
  { value: 'Keto', emoji: '🥑', subtitle: 'Muy baja en carbos, alta en grasas saludables' },
  { value: 'Low carb', emoji: '🍳', subtitle: 'Carbohidratos moderados o reducidos' },
  { value: 'Alta en proteína', emoji: '💪', subtitle: 'Enfoque en desarrollo y masa muscular' },
  { value: 'Mediterránea', emoji: '🫒', subtitle: 'Aceite de oliva, legumbres, vegetales y pescado' },
  { value: 'Sin azúcar agregada', emoji: '🍃', subtitle: 'Cero azúcares refinados o añadidos' },
  { value: 'Ninguna', emoji: '✨', subtitle: 'Sin dietas específicas por ahora' },
];

const SHOPPING_CATEGORIES: { value: ShoppingCategory; emoji: string }[] = [
  { value: 'Frutas y verduras', emoji: '🍎' },
  { value: 'Carnes', emoji: '🥩' },
  { value: 'Pescados', emoji: '🐟' },
  { value: 'Lácteos', emoji: '🧀' },
  { value: 'Huevos', emoji: '🥚' },
  { value: 'Panificados', emoji: '🍞' },
  { value: 'Fiambres', emoji: '🥓' },
  { value: 'Legumbres y cereales', emoji: '🌾' },
  { value: 'Pastas y arroz', emoji: '🍝' },
  { value: 'Congelados', emoji: '🧊' },
  { value: 'Bebidas', emoji: '🧃' },
  { value: 'Snacks y dulces', emoji: '🍪' },
];

const SHOPPING_FREQUENCIES: { value: ShoppingFrequency; emoji: string }[] = [
  { value: 'Todos los días', emoji: '⚡' },
  { value: '2–3 veces por semana', emoji: '🛒' },
  { value: 'Una vez por semana', emoji: '🗓️' },
  { value: 'Cada 2 semanas', emoji: '📦' },
  { value: 'Una vez al mes', emoji: '🚚' },
];

const SHOPPING_DAYS: ShoppingDay[] = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom', 'No tengo un día fijo'];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  initialPreferences,
  onSavePreferences,
  isEditing = false,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  // Form State
  const [prefs, setPrefs] = useState<UserPreferences>(() => {
    return initialPreferences || DEFAULT_USER_PREFERENCES;
  });

  useEffect(() => {
    if (initialPreferences) {
      setPrefs(initialPreferences);
    }
  }, [initialPreferences, isOpen]);

  if (!isOpen) return null;

  const totalSteps = 4;
  const progressPercent = Math.round(((currentStep + 1) / totalSteps) * 100);

  // Step 1: Single selection
  const handleSelectFoodPreference = (item: FoodPreference) => {
    setPrefs((prev) => ({
      ...prev,
      foodPreference: item,
    }));
  };

  // Step 2: Multiple selection with 'Ninguna' exclusivity
  const handleToggleRestriction = (item: FoodRestriction) => {
    setPrefs((prev) => {
      let current = [...prev.restrictions];
      if (item === 'Ninguna') {
        return { ...prev, restrictions: ['Ninguna'] };
      }
      // If choosing any specific restriction, remove 'Ninguna'
      current = current.filter((r) => r !== 'Ninguna');
      if (current.includes(item)) {
        current = current.filter((r) => r !== item);
        if (current.length === 0) current = ['Ninguna'];
      } else {
        current.push(item);
      }
      return { ...prev, restrictions: current };
    });
  };

  // Step 3: Multiple selection with 'Ninguna' exclusivity
  const handleToggleSpecialDiet = (item: SpecialDiet) => {
    setPrefs((prev) => {
      let current = [...prev.specialDiets];
      if (item === 'Ninguna') {
        return { ...prev, specialDiets: ['Ninguna'] };
      }
      current = current.filter((d) => d !== 'Ninguna');
      if (current.includes(item)) {
        current = current.filter((d) => d !== item);
        if (current.length === 0) current = ['Ninguna'];
      } else {
        current.push(item);
      }
      return { ...prev, specialDiets: current };
    });
  };

  // Step 4a: Multiple selection
  const handleToggleShoppingCategory = (item: ShoppingCategory) => {
    setPrefs((prev) => {
      const current = [...prev.habitualShopping];
      const index = current.indexOf(item);
      if (index >= 0) {
        current.splice(index, 1);
      } else {
        current.push(item);
      }
      return { ...prev, habitualShopping: current };
    });
  };

  // Step 4b: Single selection
  const handleSelectFrequency = (freq: ShoppingFrequency) => {
    setPrefs((prev) => ({
      ...prev,
      shoppingFrequency: freq,
    }));
  };

  // Step 4c: Day selector
  const handleSelectDay = (day: ShoppingDay) => {
    setPrefs((prev) => ({
      ...prev,
      shoppingDay: prev.shoppingDay === day ? null : day,
    }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  // Omitir step or skip entirely
  const handleSkipStep = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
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

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('nonna_onboarding_completed', 'true');
        localStorage.setItem('nonna_user_preferences', JSON.stringify(prefs));
      } catch {
        // ignore
      }
    }

    if (onSavePreferences) {
      onSavePreferences(prefs);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-flow-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="w-full max-w-lg bg-[#FAF6EF] rounded-t-[36px] sm:rounded-[36px] shadow-2xl border-2 border-[#EFE7D8] overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[90vh] animate-in zoom-in-95 duration-200">
        
        {/* Top Progress Bar & Header */}
        <div className="bg-white/85 backdrop-blur-md px-5 pt-4 pb-3 border-b border-[#EFE7D8] shrink-0">
          
          {/* Top Bar with Step counter and Skip */}
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2">
              <NonnaLogo size="sm" />
              <span className="text-[11px] font-black uppercase tracking-wider text-[#FF5A1F]">
                {isEditing ? 'Preferencias de cocina' : 'Bienvenido a Nonna'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Omitir button available on all preference steps */}
              <button
                type="button"
                onClick={handleSkipStep}
                className="text-xs font-bold text-stone-400 hover:text-stone-700 px-2.5 py-1 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
              >
                Omitir
              </button>
              {isEditing && (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                  title="Cerrar"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500">
              <span>
                Paso {currentStep + 1} de {totalSteps}
              </span>
              <span className="font-bold text-[#546538]">
                {currentStep === 0 && 'Preferencias'}
                {currentStep === 1 && 'Restricciones'}
                {currentStep === 2 && 'Dietas especiales'}
                {currentStep === 3 && 'Hábitos de compra'}
              </span>
            </div>

            {/* Visual Warm Progress Bar */}
            <div className="w-full h-2 rounded-full bg-stone-200/80 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FF5A1F] to-[#E2460B] rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-4">
          
          {/* STEP 1: Preferencias alimentarias (selección única, chips grandes) */}
          {currentStep === 0 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div>
                <span className="inline-block text-[10px] font-black uppercase tracking-wider text-[#FF5A1F] bg-[#FFF0EB] border border-[#FF5A1F]/20 px-2.5 py-0.5 rounded-full mb-1">
                  Paso 1 · Selección única
                </span>
                <h3 id="onboarding-flow-title" className="font-display text-xl font-bold text-stone-900 leading-tight">
                  ¿Cómo comés habitualmente?
                </h3>
                <p className="text-xs text-stone-600 mt-1">
                  Elegí tu estilo principal. Podés cambiarlo cuando quieras desde tu perfil.
                </p>
              </div>

              {/* Chips Grandes Tocables */}
              <div className="grid grid-cols-1 gap-2.5">
                {FOOD_PREFERENCES.map((item) => {
                  const isSelected = prefs.foodPreference === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleSelectFoodPreference(item.value)}
                      className={`w-full p-3.5 rounded-2xl text-left border-2 transition-all flex items-center gap-3.5 cursor-pointer active:scale-98 ${
                        isSelected
                          ? 'bg-white border-[#FF5A1F] shadow-md ring-2 ring-[#FF5A1F]/20'
                          : 'bg-white/80 border-[#EFE7D8] hover:border-orange-200 hover:bg-white shadow-2xs'
                      }`}
                    >
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 transition-transform ${
                          isSelected ? 'bg-[#FFF0EB] scale-105' : 'bg-stone-100'
                        }`}
                      >
                        {item.emoji}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-bold text-sm block leading-tight ${
                              isSelected ? 'text-[#FF5A1F]' : 'text-stone-900'
                            }`}
                          >
                            {item.title}
                          </span>
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                              isSelected
                                ? 'bg-[#FF5A1F] border-[#FF5A1F] text-white'
                                : 'border-stone-300 bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5 leading-snug">
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: Restricciones (selección múltiple, chips) */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div>
                <span className="inline-block text-[10px] font-black uppercase tracking-wider text-[#546538] bg-[#F0F4E8] border border-[#546538]/20 px-2.5 py-0.5 rounded-full mb-1">
                  Paso 2 · Selección múltiple
                </span>
                <h3 className="font-display text-xl font-bold text-stone-900 leading-tight">
                  ¿Tenés alguna restricción alimentaria?
                </h3>
                <p className="text-xs text-stone-600 mt-1">
                  Marcá todo lo que aplique. Si no tenés ninguna, elegí "Ninguna".
                </p>
              </div>

              {/* Chips Tocables Múltiples */}
              <div className="grid grid-cols-2 gap-2">
                {RESTRICTIONS.map((res) => {
                  const isSelected = prefs.restrictions.includes(res.value);
                  const isNone = res.value === 'Ninguna';
                  return (
                    <button
                      key={res.value}
                      type="button"
                      onClick={() => handleToggleRestriction(res.value)}
                      className={`p-3 rounded-2xl text-left border transition-all flex items-center gap-2.5 cursor-pointer active:scale-97 ${
                        isSelected
                          ? isNone
                            ? 'bg-[#F0F4E8] border-[#546538] text-[#546538] font-bold shadow-xs'
                            : 'bg-white border-[#FF5A1F] text-[#FF5A1F] font-bold shadow-xs ring-1 ring-[#FF5A1F]/30'
                          : 'bg-white/80 border-stone-200/80 text-stone-700 hover:bg-white hover:border-stone-300'
                      } ${isNone ? 'col-span-2 justify-center py-2.5' : ''}`}
                    >
                      <span className="text-xl shrink-0">{res.emoji}</span>
                      <span className="text-xs leading-tight flex-1">{res.value}</span>
                      <div
                        className={`w-4 h-4 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                          isSelected
                            ? isNone
                              ? 'bg-[#546538] border-[#546538] text-white'
                              : 'bg-[#FF5A1F] border-[#FF5A1F] text-white'
                            : 'border-stone-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2">
                <span className="text-base shrink-0">👵</span>
                <p className="leading-relaxed">
                  <span className="font-bold">Consejo de la Nonna:</span> Con estas restricciones filtramos ingredientes de riesgo para cuidar tu panza y tu salud en cada comida.
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: Dietas especiales (selección múltiple, opcional) */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div>
                <span className="inline-block text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 border border-amber-200 px-2.5 py-0.5 rounded-full mb-1">
                  Paso 3 · Opcional
                </span>
                <h3 className="font-display text-xl font-bold text-stone-900 leading-tight">
                  ¿Seguís alguna dieta especial?
                </h3>
                <p className="text-xs text-stone-600 mt-1">
                  Seleccioná las que hagas actualmente, o marcá "Ninguna" si no seguís un régimen puntual.
                </p>
              </div>

              {/* Chips Tocables con descripción */}
              <div className="space-y-2">
                {SPECIAL_DIETS.map((diet) => {
                  const isSelected = prefs.specialDiets.includes(diet.value);
                  const isNone = diet.value === 'Ninguna';
                  return (
                    <button
                      key={diet.value}
                      type="button"
                      onClick={() => handleToggleSpecialDiet(diet.value)}
                      className={`w-full p-3 rounded-2xl text-left border transition-all flex items-center gap-3 cursor-pointer active:scale-98 ${
                        isSelected
                          ? 'bg-white border-[#FF5A1F] shadow-xs ring-1 ring-[#FF5A1F]/20'
                          : 'bg-white/80 border-stone-200/80 hover:bg-white hover:border-stone-300'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-xl shrink-0">
                        {diet.emoji}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-bold text-xs block ${
                              isSelected ? 'text-[#FF5A1F]' : 'text-stone-900'
                            }`}
                          >
                            {diet.value}
                          </span>
                          <div
                            className={`w-4 h-4 rounded-md flex items-center justify-center border transition-colors ${
                              isSelected
                                ? 'bg-[#FF5A1F] border-[#FF5A1F] text-white'
                                : 'border-stone-300 bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </div>
                        <p className="text-[10px] text-stone-500 mt-0.5 truncate">
                          {diet.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: Hábitos de compra (a, b, c) */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div>
                <span className="inline-block text-[10px] font-black uppercase tracking-wider text-[#FF5A1F] bg-[#FFF0EB] border border-[#FF5A1F]/20 px-2.5 py-0.5 rounded-full mb-1">
                  Paso 4 · Hábitos de compra
                </span>
                <h3 className="font-display text-xl font-bold text-stone-900 leading-tight">
                  ¿Cómo te organizás con las compras?
                </h3>
                <p className="text-xs text-stone-600 mt-1">
                  Con estos datos la Nonna te recuerda antes de ir al súper y evita compras duplicadas.
                </p>
              </div>

              {/* Sub-pregunta a): ¿Qué comprás habitualmente? (selección múltiple por categorías) */}
              <div className="space-y-2">
                <label className="block font-bold text-stone-800 text-xs flex items-center gap-1.5">
                  <ShoppingCart className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>a) ¿Qué comprás habitualmente? (selección múltiple)</span>
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {SHOPPING_CATEGORIES.map((cat) => {
                    const isSelected = prefs.habitualShopping.includes(cat.value);
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => handleToggleShoppingCategory(cat.value)}
                        className={`p-2 rounded-xl text-left border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer active:scale-95 ${
                          isSelected
                            ? 'bg-[#FF5A1F] text-white border-[#FF5A1F] shadow-xs'
                            : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        <span className="text-base">{cat.emoji}</span>
                        <span className="truncate leading-tight">{cat.value}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sub-pregunta b): ¿Cada cuánto vas al súper? (selección única) */}
              <div className="space-y-2 pt-2 border-t border-stone-200/80">
                <label className="block font-bold text-stone-800 text-xs flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#546538]" />
                  <span>b) ¿Cada cuánto vas al súper? (selección única)</span>
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {SHOPPING_FREQUENCIES.map((freq) => {
                    const isSelected = prefs.shoppingFrequency === freq.value;
                    return (
                      <button
                        key={freq.value}
                        type="button"
                        onClick={() => handleSelectFrequency(freq.value)}
                        className={`p-2.5 rounded-xl text-left border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer active:scale-95 ${
                          isSelected
                            ? 'bg-[#546538] text-white border-[#546538] shadow-xs ring-1 ring-[#546538]/30'
                            : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        <span>{freq.emoji}</span>
                        <span className="truncate leading-tight">{freq.value}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sub-pregunta c): ¿Qué día solés ir? (OPCIONAL) */}
              <div className="space-y-2 pt-2 border-t border-stone-200/80">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-stone-800 text-xs flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    <span>c) ¿Qué día solés ir? (opcional)</span>
                  </label>
                  <span className="text-[10px] text-stone-400 font-medium">Elegí tu día favorito</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {SHOPPING_DAYS.map((day) => {
                    const isSelected = prefs.shoppingDay === day;
                    const isNoFixedDay = day === 'No tengo un día fijo';
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleSelectDay(day)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                          isSelected
                            ? 'bg-amber-500 text-white shadow-xs scale-102'
                            : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-50'
                        } ${isNoFixedDay ? 'w-full text-center mt-1' : ''}`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Footer Navigation: Atrás, Omitir, Siguiente / Guardar */}
        <div className="px-5 py-3.5 bg-white border-t border-[#EFE7D8] flex items-center justify-between gap-3 shrink-0">
          
          {/* Botón Atrás */}
          {currentStep > 0 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="py-2.5 px-3.5 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-700 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Atrás</span>
            </button>
          ) : (
            <div className="w-16" />
          )}

          {/* Action buttons on the right */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSkipStep}
              className="py-2.5 px-3 rounded-xl text-stone-500 hover:text-stone-800 font-bold text-xs transition-colors cursor-pointer"
            >
              Omitir paso
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="py-2.5 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#FF5A1F]/20 transition-all cursor-pointer active:scale-95"
            >
              <span>{currentStep === totalSteps - 1 ? (isEditing ? 'Guardar cambios' : '¡Listo, a cocinar!') : 'Siguiente'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
