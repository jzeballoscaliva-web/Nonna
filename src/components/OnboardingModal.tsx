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
  ShieldCheck,
  Lock,
  Refrigerator,
  ChefHat,
  Share2,
  Users,
  Camera,
  Info,
  FileText,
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
import { TERMS_AND_CONDITIONS_SECTIONS } from '../data/termsData';
import { NonnaLogo } from './NonnaLogo';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPreferences?: UserPreferences;
  onSavePreferences?: (prefs: UserPreferences) => void;
  isEditing?: boolean;
  initialPhase?: 'preferences' | 'terms' | 'tutorial';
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

// Mini tutorial slides definitions
const TUTORIAL_SLIDES = [
  {
    step: 1,
    title: 'Tu Heladera Inteligente',
    badge: 'Paso 1 de 4',
    icon: Refrigerator,
    iconBg: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    highlight: 'Semáforo de frescura que te avisa antes de que venza',
    desc: 'Cargá lo que comprás por foto, voz o texto. La Nonna ordena tus alimentos y te muestra con auras verdes, amarillas y rojas qué tenés que comer primero para no tirar comida ni plata.',
    tip: 'Tip: Tocá cualquier alimento para ver cuánto tiempo le queda según las normas de ANMAT y FoodKeeper.',
  },
  {
    step: 2,
    title: 'Buscador de Recetas con lo que Tenés',
    badge: 'Paso 2 de 4',
    icon: ChefHat,
    iconBg: 'bg-orange-100 text-[#FF5A1F] border-orange-200',
    highlight: 'Elegí tus ingredientes y cociná sin comprar de más',
    desc: 'En la sección de Recetas podés buscar platos eligiendo exactamente los alimentos que tenés en la heladera. ¡Al terminar, sacale una foto a tu plato y compartilo por WhatsApp o redes!',
    tip: 'Tip: Mirá el "Secreto de la Nonna" en cada receta para que te quede con sabor de hogar.',
  },
  {
    step: 3,
    title: 'El Bot de la Nonna',
    badge: 'Paso 3 de 4',
    icon: Sparkles,
    iconBg: 'bg-amber-100 text-amber-700 border-amber-200',
    highlight: 'Tu consejera de cocina y seguridad alimentaria 24/7',
    desc: 'Tocá la carita de la abuela flotante para preguntarle cómo cocinar (arroz al dente, huevos en su punto), cómo darte cuenta si una carne o pollo está en mal estado, o cómo interpretar las fechas de vencimiento de ANMAT.',
    tip: 'Tip: Cuenta con atajos rápidos de Cocina Fácil, Inocuidad y Trucos Caseros.',
  },
  {
    step: 4,
    title: 'Heladera Familiar Compartida',
    badge: 'Paso 4 de 4',
    icon: Users,
    iconBg: 'bg-sky-100 text-sky-700 border-sky-200',
    highlight: 'Un único código para que toda tu casa esté sincronizada',
    desc: 'En tu perfil tenés un código familiar (ej: NONNA-7429) y un código QR. Compartilo con tu familia o convivientes para que todos vean la misma heladera y sepan qué hace falta comprar.',
    tip: 'Tip: Todos pueden actualizar la heladera desde su celular al instante.',
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  initialPreferences,
  onSavePreferences,
  isEditing = false,
  initialPhase,
}) => {
  // Screen phase: 'preferences' (steps 0-3), 'terms' (Términos y Condiciones), 'tutorial' (steps 0-3)
  const [phase, setPhase] = useState<'preferences' | 'terms' | 'tutorial'>('preferences');
  const [currentStep, setCurrentStep] = useState(0);
  const [tutorialStep, setTutorialStep] = useState(0);

  // Form State
  const [prefs, setPrefs] = useState<UserPreferences>(() => {
    return initialPreferences || DEFAULT_USER_PREFERENCES;
  });
  const [termsAccepted, setTermsAccepted] = useState<boolean>(() => {
    return Boolean(initialPreferences?.termsAccepted);
  });

  useEffect(() => {
    if (initialPreferences) {
      setPrefs(initialPreferences);
      setTermsAccepted(Boolean(initialPreferences.termsAccepted));
    }
  }, [initialPreferences, isOpen]);

  // Reset to first step or designated initialPhase
  useEffect(() => {
    if (isOpen) {
      if (initialPhase) {
        setPhase(initialPhase);
      } else if (!isEditing) {
        setPhase('preferences');
      }
      setCurrentStep(0);
      setTutorialStep(0);
    }
  }, [isOpen, isEditing, initialPhase]);

  if (!isOpen) return null;

  const totalPreferenceSteps = 4;
  const progressPercent =
    phase === 'preferences'
      ? Math.round(((currentStep + 1) / (totalPreferenceSteps + 1)) * 100)
      : phase === 'terms'
      ? 100
      : Math.round(((tutorialStep + 1) / TUTORIAL_SLIDES.length) * 100);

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

  // Flow navigation
  const handleNextPreference = () => {
    if (currentStep < totalPreferenceSteps - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      if (isEditing) {
        handleFinalFinish({
          ...prefs,
          termsAccepted: true,
        });
      } else {
        // Completed all preferences -> Proceed to Términos y Condiciones!
        setPhase('terms');
      }
    }
  };

  const handlePrevPreference = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSkipPreferenceStep = () => {
    if (currentStep < totalPreferenceSteps - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      if (isEditing) {
        handleFinalFinish({
          ...prefs,
          termsAccepted: true,
        });
      } else {
        setPhase('terms');
      }
    }
  };

  // Handling acceptance of Terms & Conditions + optional anonymous data program
  const handleAcceptTermsAndContinue = () => {
    if (!termsAccepted) return;
    const updated: UserPreferences = {
      ...prefs,
      termsAccepted: true,
      dataSharingConsent: prefs.dataSharingConsent ?? false,
    };
    setPrefs(updated);
    savePreferencesToStorage(updated);

    if (isEditing) {
      handleFinalFinish(updated);
    } else {
      // Advance directly to the mini tutorial
      setPhase('tutorial');
      setTutorialStep(0);
    }
  };

  // Tutorial navigation
  const handleNextTutorial = () => {
    if (tutorialStep < TUTORIAL_SLIDES.length - 1) {
      setTutorialStep((prev) => prev + 1);
    } else {
      handleFinalFinish();
    }
  };

  const handlePrevTutorial = () => {
    if (tutorialStep > 0) {
      setTutorialStep((prev) => prev - 1);
    } else {
      setPhase('terms');
    }
  };

  const savePreferencesToStorage = (pToSave = prefs) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('nonna_onboarding_completed', 'true');
        localStorage.setItem('nonna_user_preferences', JSON.stringify(pToSave));
      } catch {
        // ignore
      }
    }
  };

  const handleFinalFinish = (pToSave = prefs) => {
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

    savePreferencesToStorage(pToSave);

    if (onSavePreferences) {
      onSavePreferences(pToSave);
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
          
          {/* Top Bar with Step counter and Skip button */}
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2">
              <NonnaLogo size="sm" />
              <span className="text-[11px] font-black uppercase tracking-wider text-[#FF5A1F]">
                {phase === 'tutorial'
                  ? 'Tutorial NONNA'
                  : phase === 'terms'
                  ? 'Términos y Condiciones'
                  : isEditing
                  ? 'Preferencias de cocina'
                  : 'Bienvenido a NONNA'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Omitir button: available on all preference steps & tutorial */}
              {phase !== 'terms' && (
                <button
                  type="button"
                  onClick={() => {
                    if (phase === 'preferences') {
                      handleSkipPreferenceStep();
                    } else {
                      handleFinalFinish();
                    }
                  }}
                  className="text-xs font-bold text-stone-400 hover:text-stone-700 px-2.5 py-1 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  {phase === 'tutorial' ? 'Omitir tutorial' : 'Omitir'}
                </button>
              )}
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
                {phase === 'preferences' && `Paso ${currentStep + 1} de ${totalPreferenceSteps}`}
                {phase === 'terms' && 'Términos y Condiciones'}
                {phase === 'tutorial' && `Tutorial ${tutorialStep + 1} de ${TUTORIAL_SLIDES.length}`}
              </span>
              <span className="font-bold text-[#546538]">
                {phase === 'preferences' && currentStep === 0 && 'Preferencias'}
                {phase === 'preferences' && currentStep === 1 && 'Restricciones'}
                {phase === 'preferences' && currentStep === 2 && 'Dietas especiales'}
                {phase === 'preferences' && currentStep === 3 && 'Hábitos de compra'}
                {phase === 'terms' && 'Lectura y aceptación'}
                {phase === 'tutorial' && TUTORIAL_SLIDES[tutorialStep].title}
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
          
          {/* ========================================================= */}
          {/* FASE 1: PREFERENCIAS (PASOS 1 AL 4)                      */}
          {/* ========================================================= */}
          {phase === 'preferences' && (
            <>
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
            </>
          )}

          {/* ========================================================= */}
          {/* FASE 2: TÉRMINOS Y CONDICIONES                            */}
          {/* ========================================================= */}
          {phase === 'terms' && (
            <div className="space-y-3.5 animate-in fade-in slide-in-from-right-4 duration-200">
              {/* Badge & Title */}
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#FF5A1F] bg-[#FFF0EB] border border-[#FF5A1F]/20 px-2.5 py-0.5 rounded-full mb-1.5">
                  <FileText className="w-3 h-3 text-[#FF5A1F]" />
                  <span>Términos y Condiciones</span>
                </span>

                <h3
                  id="onboarding-flow-title"
                  className="font-display text-xl font-bold text-stone-900 leading-snug"
                >
                  Términos y Condiciones de uso
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  Revisá y aceptá los términos antes de comenzar a usar la app.
                </p>
              </div>

              {/* Scrollable Legal Document Container (13 puntos completos) */}
              <div className="p-4 rounded-2xl bg-white border border-[#EFE7D8] shadow-xs max-h-[38vh] overflow-y-auto space-y-4 text-xs text-stone-700 leading-relaxed">
                {TERMS_AND_CONDITIONS_SECTIONS.map((sec) => (
                  <div key={sec.number} className="space-y-1.5">
                    <h4 className="font-bold text-stone-900 text-xs sm:text-[13px]">
                      {sec.title}
                    </h4>

                    {sec.paragraphs?.map((p, pIdx) => (
                      <p key={pIdx} className="text-stone-700 leading-relaxed">
                        {p}
                      </p>
                    ))}

                    {sec.bullets && (
                      <ul className="space-y-1 pl-1">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-1.5 text-stone-700">
                            <span className="text-[#FF5A1F] font-bold shrink-0">•</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {sec.subsection && (
                      <div className="mt-2 p-3 rounded-xl bg-orange-50/60 border border-orange-200/80 space-y-1.5">
                        <h5 className="font-bold text-[#C2410C] text-xs">
                          {sec.subsection.title}
                        </h5>
                        <ul className="space-y-1 pl-1">
                          {sec.subsection.bullets.map((sb, sbIdx) => (
                            <li key={sbIdx} className="flex items-start gap-1.5 text-stone-700">
                              <span className="text-[#FF5A1F] font-bold shrink-0">•</span>
                              <span>{sb}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Checkbox obligatorio de aceptación de Términos y Condiciones */}
              <button
                type="button"
                onClick={() => setTermsAccepted((prev) => !prev)}
                className={`w-full p-3 rounded-2xl text-left border-2 transition-all flex items-start gap-3 cursor-pointer active:scale-99 ${
                  termsAccepted
                    ? 'bg-white border-[#546538] shadow-xs ring-2 ring-[#546538]/15'
                    : 'bg-white border-stone-300 hover:border-[#FF5A1F]/60'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 mt-0.5 transition-colors ${
                    termsAccepted
                      ? 'bg-[#546538] border-[#546538] text-white'
                      : 'border-stone-300 bg-stone-50'
                  }`}
                >
                  {termsAccepted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <div className="text-xs leading-snug">
                  <span className="font-bold text-stone-900 block">
                    Acepto los Términos y Condiciones y la Política de Privacidad
                  </span>
                  <span className="text-[11px] text-stone-500">
                    Incluye el tratamiento de preferencias alimentarias y restricciones indicadas para adaptar recetas y avisos.
                  </span>
                </div>
              </button>

              {/* Programa opcional Punto 7: "¿Querés ayudar a que NONA sea gratis?" */}
              <div className="p-3 rounded-2xl bg-white/90 border border-[#EFE7D8] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-stone-800">
                    Programa opcional: "¿Querés ayudar a que NONA sea gratis?"
                  </span>
                  <span className="text-[10px] font-bold text-[#546538] bg-[#F0F4E8] px-2 py-0.5 rounded-full shrink-0">
                    Voluntario
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 leading-snug">
                  Datos agregados y anónimos sin tu nombre (Punto 7). Podés cambiarlo cuando quieras desde Configuración.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPrefs((prev) => ({
                        ...prev,
                        dataSharingConsent: true,
                      }))
                    }
                    className={`p-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border-2 ${
                      prefs.dataSharingConsent === true
                        ? 'bg-[#FF5A1F] text-white border-[#FF5A1F] shadow-xs'
                        : 'bg-white hover:bg-orange-50 text-stone-800 border-stone-200 hover:border-[#FF5A1F]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Sí, acepto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPrefs((prev) => ({
                        ...prev,
                        dataSharingConsent: false,
                      }))
                    }
                    className={`p-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border-2 ${
                      prefs.dataSharingConsent === false
                        ? 'bg-stone-800 text-white border-stone-800 shadow-xs'
                        : 'bg-white hover:bg-stone-100 text-stone-800 border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <X className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>No, gracias</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* FASE 3: MINI TUTORIAL DE CÓMO USAR LA APP                 */}
          {/* ========================================================= */}
          {phase === 'tutorial' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              
              {/* Tutorial Slide Card */}
              {(() => {
                const slide = TUTORIAL_SLIDES[tutorialStep];
                const IconComponent = slide.icon;

                return (
                  <div className="space-y-4">
                    {/* Badge and Step count */}
                    <div className="flex items-center justify-between">
                      <span className="inline-block text-[10px] font-black uppercase tracking-wider text-[#FF5A1F] bg-[#FFF0EB] border border-[#FF5A1F]/20 px-2.5 py-0.5 rounded-full">
                        {slide.badge}
                      </span>
                      <span className="text-[11px] font-bold text-stone-400">
                        {tutorialStep + 1} de {TUTORIAL_SLIDES.length}
                      </span>
                    </div>

                    {/* Visual Card Hero */}
                    <div className="p-5 rounded-3xl bg-white border border-[#EFE7D8] shadow-sm space-y-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-2xl shadow-xs shrink-0 ${slide.iconBg}`}
                        >
                          <IconComponent className="w-7 h-7" />
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-bold text-stone-900 leading-snug">
                            {slide.title}
                          </h3>
                          <span className="inline-block text-xs font-bold text-[#FF5A1F] mt-0.5">
                            {slide.highlight}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                        {slide.desc}
                      </p>

                      {/* Visual micro-demo based on slide */}
                      {slide.step === 1 && (
                        <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200/80 flex items-center justify-around text-[10px] font-bold">
                          <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>Verde: Fresco</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
                            <span className="w-2 h-2 rounded-full bg-amber-500" />
                            <span>Amarillo: Pronto</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-rose-700 bg-rose-50 px-2.5 py-1 rounded-xl border border-rose-200">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                            <span>Rojo: ¡Hoy!</span>
                          </div>
                        </div>
                      )}

                      {slide.step === 2 && (
                        <div className="p-3 bg-orange-50/70 rounded-2xl border border-orange-200/80 flex items-center justify-between text-[11px] text-stone-700 font-semibold">
                          <div className="flex items-center gap-2">
                            <span>🔍 Buscá por ingrediente</span>
                            <span>➡️</span>
                            <span>🍲 Cociná</span>
                          </div>
                          <span className="text-[10px] bg-white text-[#FF5A1F] font-bold px-2 py-0.5 rounded-lg border border-orange-200 flex items-center gap-1">
                            <Camera className="w-3 h-3" />
                            <span>Foto & WhatsApp</span>
                          </span>
                        </div>
                      )}

                      {slide.step === 3 && (
                        <div className="p-3 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 flex items-center justify-between text-[10px] font-bold text-stone-700">
                          <div className="flex items-center gap-1 text-[#546538]">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Normas oficiales ANMAT</span>
                          </div>
                          <span className="text-stone-500 font-normal">
                            + USDA FoodKeeper & Técnicas de cocina
                          </span>
                        </div>
                      )}

                      {slide.step === 4 && (
                        <div className="p-3 bg-sky-50/80 rounded-2xl border border-sky-200/80 flex items-center justify-between text-[11px] font-semibold text-sky-900">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-sky-700" />
                            <span>Toda la familia en la misma heladera</span>
                          </div>
                          <span className="font-mono font-bold text-xs bg-white px-2 py-0.5 rounded border border-sky-300">
                            NONNA-XXXX
                          </span>
                        </div>
                      )}

                      {/* Practical Tip */}
                      <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2">
                        <span className="text-sm shrink-0">💡</span>
                        <p className="leading-snug">{slide.tip}</p>
                      </div>
                    </div>

                    {/* Step indicator dots */}
                    <div className="flex items-center justify-center gap-2 py-1">
                      {TUTORIAL_SLIDES.map((s, idx) => (
                        <button
                          key={s.step}
                          type="button"
                          onClick={() => setTutorialStep(idx)}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            tutorialStep === idx ? 'w-6 bg-[#FF5A1F]' : 'w-2 bg-stone-300 hover:bg-stone-400'
                          }`}
                          aria-label={`Ir al paso ${idx + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                );
              })()}

            </div>
          )}

        </div>

        {/* Footer Navigation */}
        <div className="px-5 py-3.5 bg-white border-t border-[#EFE7D8] flex items-center justify-between gap-3 shrink-0">
          
          {/* Left Button: Atrás (when applicable) */}
          {phase === 'preferences' ? (
            currentStep > 0 ? (
              <button
                type="button"
                onClick={handlePrevPreference}
                className="py-2.5 px-3.5 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-700 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Atrás</span>
              </button>
            ) : (
              <div className="w-16" />
            )
          ) : phase === 'terms' ? (
            isEditing ? (
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 px-3.5 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-700 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Volver</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPhase('preferences');
                  setCurrentStep(totalPreferenceSteps - 1);
                }}
                className="py-2.5 px-3.5 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-700 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Atrás</span>
              </button>
            )
          ) : tutorialStep > 0 ? (
            <button
              type="button"
              onClick={handlePrevTutorial}
              className="py-2.5 px-3.5 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-700 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Atrás</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPhase('terms')}
              className="py-2.5 px-3.5 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-700 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Atrás</span>
            </button>
          )}

          {/* Right Action buttons */}
          <div className="flex items-center gap-2">
            {/* Omitir button (not shown on mandatory terms acceptance) */}
            {phase !== 'terms' && (
              <button
                type="button"
                onClick={() => {
                  if (phase === 'preferences') {
                    handleSkipPreferenceStep();
                  } else {
                    handleFinalFinish();
                  }
                }}
                className="py-2.5 px-3 rounded-xl text-stone-500 hover:text-stone-800 font-bold text-xs transition-colors cursor-pointer"
              >
                {phase === 'tutorial' ? 'Omitir' : 'Omitir paso'}
              </button>
            )}

            {/* Main Forward / Siguiente button */}
            {phase === 'preferences' && (
              <button
                type="button"
                onClick={handleNextPreference}
                className="py-2.5 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#FF5A1F]/20 transition-all cursor-pointer active:scale-95"
              >
                <span>
                  {currentStep === totalPreferenceSteps - 1 && isEditing
                    ? 'Guardar cambios'
                    : 'Siguiente'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {phase === 'terms' && (
              <button
                type="button"
                disabled={!termsAccepted}
                onClick={handleAcceptTermsAndContinue}
                className="py-2.5 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#FF5A1F]/20 transition-all cursor-pointer active:scale-95"
              >
                <span>{isEditing ? 'Guardar' : 'Aceptar y continuar'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {phase === 'tutorial' && (
              <button
                type="button"
                onClick={handleNextTutorial}
                className="py-2.5 px-4 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#FF5A1F]/20 transition-all cursor-pointer active:scale-95"
              >
                <span>
                  {tutorialStep === TUTORIAL_SLIDES.length - 1
                    ? '¡Empezar a cocinar!'
                    : 'Siguiente'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
