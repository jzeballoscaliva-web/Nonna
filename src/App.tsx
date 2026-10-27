import React, { useState, useEffect } from 'react';
import { FoodItem, Recipe, StatsData, UserPreferences } from './types';
import { INITIAL_FOOD_ITEMS, SAMPLE_DEMO_ITEMS, INITIAL_RECIPES, INITIAL_STATS, DEFAULT_USER_PREFERENCES } from './data/mockData';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { FridgeSidePanel } from './components/FridgeSidePanel';
import { BottomNav, ActiveTab } from './components/BottomNav';
import { FridgeView } from './components/FridgeView';
import { RecipesView } from './components/RecipesView';
import { StatsView } from './components/StatsView';
import { FoodDetailModal } from './components/FoodDetailModal';
import { AddFoodModal } from './components/AddFoodModal';
import { VoiceInputModal } from './components/VoiceInputModal';
import { NonnaChat } from './components/NonnaChat';
import { ProfileModal } from './components/ProfileModal';
import { CheckFridgeExitModal } from './components/CheckFridgeExitModal';
import { NonnaStoryModal } from './components/NonnaStoryModal';
import { PhotoInputModal } from './components/PhotoInputModal';
import { OnboardingModal } from './components/OnboardingModal';
import { NonnaLogo } from './components/NonnaLogo';
import { NONNA_LOGO_DATA_URI } from './assets/nativeAssets';
import { getExpiryInfo, getTodayDateString } from './utils/expiry';
import { Smartphone, Sparkles, X, AlertTriangle } from 'lucide-react';

interface ActivePushNotification {
  type: 'consumption' | 'expiry';
  title: string;
  subtitle: string;
  badge: string;
  isUrgent?: boolean;
}

export default function App() {
  const [items, setItems] = useState<FoodItem[]>(() => {
    if (typeof window !== 'undefined') {
      // One-time clear of previous mock items to ensure fridge starts completely empty
      if (!localStorage.getItem('nonna_fridge_empty_initialized_v2')) {
        localStorage.removeItem('nonna_food_items');
        localStorage.setItem('nonna_fridge_empty_initialized_v2', 'true');
        return [];
      }
      const saved = localStorage.getItem('nonna_food_items');
      if (saved !== null) {
        try {
          return JSON.parse(saved);
        } catch {
          // ignore
        }
      }
    }
    // Starts 100% empty
    return [];
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('nonna_food_items', JSON.stringify(items));
        if ('BroadcastChannel' in window) {
          const channel = new BroadcastChannel('nonna_family_sync_channel');
          channel.postMessage({ type: 'SYNC_ITEMS', items });
          channel.close();
        }
      } catch {
        // ignore
      }
    }
  }, [items]);
  const [recipes] = useState<Recipe[]>(INITIAL_RECIPES);
  const [stats, setStats] = useState<StatsData>(INITIAL_STATS);
  const [activeTab, setActiveTab] = useState<ActiveTab>('fridge');

  // Modals state
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<FoodItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isFridgeExitModalOpen, setIsFridgeExitModalOpen] = useState(false);
  const [isNonnaStoryOpen, setIsNonnaStoryOpen] = useState(false);
  const [isNonnaChatOpen, setIsNonnaChatOpen] = useState(false);

  // Onboarding flow (opens automatically on first use)
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const completed = localStorage.getItem('nonna_onboarding_completed');
      return !completed; // open automatically on first use
    }
    return false;
  });
  const [isOnboardingEditing, setIsOnboardingEditing] = useState(false);
  const [onboardingPhase, setOnboardingPhase] = useState<'preferences' | 'terms' | 'tutorial'>('preferences');

  // User dietary & shopping preferences (saved in localStorage)
  const [userPreferences, setUserPreferences] = useState<UserPreferences>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nonna_user_preferences');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // ignore
        }
      }
    }
    return DEFAULT_USER_PREFERENCES;
  });

  const handleSavePreferences = (newPrefs: UserPreferences) => {
    setUserPreferences(newPrefs);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('nonna_user_preferences', JSON.stringify(newPrefs));
      } catch {
        // ignore
      }
    }
    showToast('Preferencias alimentarias guardadas');
  };

  // Push notification state
  const [activePushNotification, setActivePushNotification] = useState<ActivePushNotification | null>(null);
  
  // Notification configuration state (saved in profile)
  const [expiryNotificationConfig, setExpiryNotificationConfig] = useState({
    enabled: true,
    time: '10:30',
    advanceDays: 0,
  });

  const [consumptionNotificationConfig, setConsumptionNotificationConfig] = useState({
    enabled: true,
    time: '20:30',
    frequency: 'Cena (20:30)',
  });

  // User / family profile name
  const [profileName, setProfileName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nonna_profile_name') || 'Familia';
    }
    return 'Familia';
  });

  // Family account code (shared across members)
  const [familyCode, setFamilyCode] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nonna_family_code');
      if (saved) return saved;
      const initial = `NONNA-${Math.floor(1000 + Math.random() * 9000)}`;
      localStorage.setItem('nonna_family_code', initial);
      return initial;
    }
    return 'NONNA-7429';
  });

  // Household members count
  const [householdMembers, setHouseholdMembers] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nonna_household_members');
      if (saved) return parseInt(saved, 10) || 2;
    }
    return 2;
  });

  const handleSaveProfileName = (newName: string) => {
    const val = newName.trim() || 'Familia';
    setProfileName(val);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('nonna_profile_name', val);
      } catch {
        // ignore
      }
    }
  };

  const handleUpdateFamilyCode = (newCode: string) => {
    const val = newCode.trim().toUpperCase();
    setFamilyCode(val);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('nonna_family_code', val);
      } catch {
        // ignore
      }
    }
    showToast(`Cuenta familiar sincronizada: ${val}`);
  };

  const handleUpdateHouseholdMembers = (count: number) => {
    setHouseholdMembers(count);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('nonna_household_members', count.toString());
      } catch {
        // ignore
      }
    }
  };

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  // Automatic join via shared URL link (?join_code=XYZ or ?codigo=XYZ)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const codeFromUrl = params.get('join_code') || params.get('codigo');
      if (codeFromUrl) {
        const cleaned = codeFromUrl.trim().toUpperCase();
        setFamilyCode(cleaned);
        localStorage.setItem('nonna_family_code', cleaned);
        showToast(`¡Te uniste a la cocina familiar con el código ${cleaned}!`);
        // Remove query param from browser address bar smoothly
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, '', cleanUrl);
      }
    } catch {
      // ignore
    }
  }, []);

  // Real-time synchronization across browser tabs/windows
  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;
    const channel = new BroadcastChannel('nonna_family_sync_channel');

    channel.onmessage = (event) => {
      if (event.data?.type === 'SYNC_ITEMS' && Array.isArray(event.data.items)) {
        setItems(event.data.items);
      }
    };

    return () => {
      channel.close();
    };
  }, []);

  // Trigger consumption push notification
  const triggerConsumptionPush = () => {
    setActivePushNotification({
      type: 'consumption',
      badge: 'Control de Heladera',
      title: '¿Sacaste algo de la heladera hoy? ¿Qué cosa?',
      subtitle: 'Tocá acá para marcar qué consumiste y mantener tu heladera al día 🍲',
      isUrgent: false,
    });

    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        try {
          new Notification('Nonna: ¿Sacaste algo de la heladera?', {
            body: '¿Qué consumiste hoy? Tocá para registrarlo y mantener tu heladera al día.',
            icon: NONNA_LOGO_DATA_URI,
          });
        } catch {
          // ignore
        }
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission();
      }
    }
  };

  // Trigger expiry push notification
  const triggerExpiryPush = () => {
    const expiringItems = items.filter(
      (i) => getExpiryInfo(i.expiryDate).status === 'danger'
    );
    const names = expiringItems.length > 0
      ? expiringItems.map((i) => i.name).join(', ')
      : 'Espinacas frescas, Ricotta fresca';

    setActivePushNotification({
      type: 'expiry',
      badge: 'Alerta de Vencimiento',
      title: `⚠️ ¡Alimentos por vencer hoy! (${names})`,
      subtitle: 'Tocá acá para ver qué recetas podés cocinar ya mismo y salvarlos 🍳',
      isUrgent: true,
    });

    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        try {
          new Notification('Nonna: ¡Alerta de vencimiento!', {
            body: `Tenés alimentos que vencen hoy (${names}). ¡Mirá recetas para aprovecharlos!`,
            icon: NONNA_LOGO_DATA_URI,
          });
        } catch {
          // ignore
        }
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission();
      }
    }
  };

  // Add single item
  const handleAddItem = (newItem: Omit<FoodItem, 'id' | 'addedAt'>) => {
    const itemWithId: FoodItem = {
      ...newItem,
      id: `item-${Date.now()}`,
      addedAt: getTodayDateString(),
    };
    setItems((prev) => [itemWithId, ...prev]);
    showToast(`¡${itemWithId.name} guardado en la heladera!`);
  };

  // Add multiple items from voice or photo
  const handleAddMultiple = (
    newItems: Omit<FoodItem, 'id' | 'addedAt'>[],
    source: 'voice' | 'photo' = 'voice'
  ) => {
    const itemsWithIds: FoodItem[] = newItems.map((item, idx) => ({
      ...item,
      id: `item-${Date.now()}-${idx}`,
      addedAt: getTodayDateString(),
    }));
    setItems((prev) => [...itemsWithIds, ...prev]);
    showToast(
      `¡${itemsWithIds.length} alimentos agregados ${
        source === 'photo' ? 'por foto' : 'por voz'
      }!`
    );
  };

  // Mark food as consumed (salvado)
  const handleConsumeItem = (itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    setSelectedItemForDetail(null);

    // Update stats
    setStats((prev) => ({
      ...prev,
      savedThisMonth: prev.savedThisMonth + 1,
      estimatedSavingsPesos: prev.estimatedSavingsPesos + 3800,
      savedKg: Number((prev.savedKg + 0.4).toFixed(1)),
      avoidedCo2Kg: Number((prev.avoidedCo2Kg + 0.9).toFixed(1)),
      streakDays: prev.streakDays + 1,
    }));

    if (item) {
      showToast(`¡Bien hecho! ${item.name} consumido y salvado.`);
    }
  };

  // Consume multiple items from the exit check modal
  const handleConsumeMultipleItems = (itemIds: string[]) => {
    const count = itemIds.length;
    setItems((prev) => prev.filter((i) => !itemIds.includes(i.id)));

    // Update stats
    setStats((prev) => ({
      ...prev,
      savedThisMonth: prev.savedThisMonth + count,
      estimatedSavingsPesos: prev.estimatedSavingsPesos + count * 3800,
      savedKg: Number((prev.savedKg + count * 0.4).toFixed(1)),
      avoidedCo2Kg: Number((prev.avoidedCo2Kg + count * 0.9).toFixed(1)),
      streakDays: prev.streakDays + 1,
    }));

    showToast(`¡Buen provecho! Se registraron ${count} alimentos consumidos.`);
  };

  // Mark food as discarded (vencido sin consumir)
  const handleDiscardItem = (itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    setSelectedItemForDetail(null);

    // Update stats
    setStats((prev) => ({
      ...prev,
      wastedThisMonth: prev.wastedThisMonth + 1,
      streakDays: 0, // resets streak
    }));

    if (item) {
      showToast(`Se descartó ${item.name}. ¡La próxima la salvamos con la Nonna!`);
    }
  };

  // Cook recipe: deduct used ingredients from fridge and add to saved stats
  const handleCookRecipe = (recipe: Recipe) => {
    const ingredientNames = recipe.ingredients.map((ing) => ing.name.toLowerCase());
    
    // Find matching items in fridge to consume
    const matchingItemIds: string[] = [];
    items.forEach((item) => {
      const itemLower = item.name.toLowerCase();
      if (
        ingredientNames.some(
          (name) => itemLower.includes(name) || name.includes(itemLower)
        )
      ) {
        matchingItemIds.push(item.id);
      }
    });

    // Remove consumed items from fridge
    if (matchingItemIds.length > 0) {
      setItems((prev) => prev.filter((i) => !matchingItemIds.includes(i.id)));
    }

    // Boost stats
    const savedCount = Math.max(1, matchingItemIds.length);
    setStats((prev) => ({
      ...prev,
      savedThisMonth: prev.savedThisMonth + savedCount,
      estimatedSavingsPesos: prev.estimatedSavingsPesos + savedCount * 4200,
      savedKg: Number((prev.savedKg + savedCount * 0.5).toFixed(1)),
      avoidedCo2Kg: Number((prev.avoidedCo2Kg + savedCount * 1.1).toFixed(1)),
      streakDays: prev.streakDays + 1,
    }));

    showToast(`¡Cocinaste "${recipe.title}"! Se descontaron los ingredientes.`);
  };

  // Reset fridge: delete all loaded products, leaving it completely clean like newly downloaded
  const handleResetFridge = () => {
    setItems([]);
    setSelectedItemForDetail(null);
    setStats({
      savedThisMonth: 0,
      wastedThisMonth: 0,
      estimatedSavingsPesos: 0,
      savedKg: 0,
      avoidedCo2Kg: 0,
      streakDays: 0,
      categories: INITIAL_STATS.categories.map((c) => ({ ...c, percentage: 0 })),
    });
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('nonna_food_items', JSON.stringify([]));
      } catch {
        // ignore
      }
    }
    showToast('¡Heladera reseteada! Se eliminaron todos los productos cargados.');
  };

  // Optional: Load sample items for demonstration
  const handleLoadSampleData = () => {
    setItems(SAMPLE_DEMO_ITEMS);
    setSelectedItemForDetail(null);
    showToast('¡Alimentos de ejemplo cargados en la heladera!');
  };

  // Count recipes rescuing expiring items
  const dangerousItemNames = items
    .filter((i) => getExpiryInfo(i.expiryDate).status === 'danger')
    .map((i) => i.name.toLowerCase());

  const recipesRescueCount = recipes.filter((r) =>
    r.ingredients.some((ing) =>
      dangerousItemNames.some(
        (danger) =>
          ing.name.toLowerCase().includes(danger) ||
          danger.includes(ing.name.toLowerCase())
      )
    )
  ).length;

  return (
    <div className="min-h-screen bg-[#FAF6EF] flex flex-col font-sans antialiased text-stone-900 selection:bg-[#FF5A1F] selection:text-white">
      {/* Top Header: stays at top across full width in both desktop and mobile */}
      <Header
        items={items}
        profileName={profileName}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onNavigateToRecipes={() => setActiveTab('recipes')}
        onOpenNonnaStory={() => setIsNonnaStoryOpen(true)}
      />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-stone-900/95 text-white backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 border border-white/10 text-xs font-semibold">
            <Sparkles className="w-4 h-4 text-[#FF5A1F] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Push Notification Banner Simulation */}
      {activePushNotification && (
        <div
          onClick={() => {
            if (activePushNotification.type === 'consumption') {
              setIsFridgeExitModalOpen(true);
            } else if (activePushNotification.type === 'expiry') {
              setActiveTab('recipes');
              showToast('Mostrando recetas para aprovechar los alimentos por vencer');
            }
            setActivePushNotification(null);
          }}
          className={`fixed top-16 inset-x-3 sm:inset-x-auto sm:right-6 sm:w-96 z-50 animate-in slide-in-from-top duration-300 p-3.5 rounded-2xl shadow-2xl border cursor-pointer transition-all active:scale-[0.98] ${
            activePushNotification.isUrgent
              ? 'bg-gradient-to-r from-stone-900 via-rose-950 to-stone-900 text-white border-rose-500/40 shadow-rose-950/40'
              : 'bg-stone-900/95 backdrop-blur-xl text-white border-white/20'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <div className="relative shrink-0">
              <NonnaLogo size="sm" />
              {activePushNotification.isUrgent && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-rose-500 border-2 border-stone-900 animate-ping" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-[10px] text-stone-400 font-bold uppercase tracking-wider mb-0.5">
                <span className="flex items-center gap-1">
                  <span className={activePushNotification.isUrgent ? 'text-rose-400 font-black' : 'text-[#FF5A1F]'}>
                    Nonna
                  </span>
                  <span>· {activePushNotification.badge}</span>
                </span>
                <span>Ahora</span>
              </div>
              <h4 className="text-xs font-bold text-white leading-tight">
                {activePushNotification.title}
              </h4>
              <p className="text-[11px] text-stone-300 mt-0.5 leading-snug">
                {activePushNotification.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActivePushNotification(null);
              }}
              className="text-stone-400 hover:text-white p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Body: Desktop Left Sidebar + Full-width Content */}
      <div className="flex-1 flex flex-row relative w-full">
        {/* Desktop Fixed Left Sidebar (ancho ~240px, visible en pantallas >= 1024px) */}
        <Sidebar
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          recipesRescueCount={recipesRescueCount}
          itemsCount={items.length}
          expiringCount={
            items.filter((i) => getExpiryInfo(i.expiryDate).status === 'danger').length
          }
          onOpenNonnaChat={() => setIsNonnaChatOpen(true)}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
          onOpenPhotoModal={() => setIsPhotoModalOpen(true)}
          onOpenOnboarding={() => setIsOnboardingOpen(true)}
        />

        {/* Main Content: Takes the rest of the screen width (not a narrow phone column) */}
        <main className="flex-1 min-w-0 w-full overflow-x-hidden flex flex-col">
          {activeTab === 'fridge' && (
            <div className="flex-1 flex flex-col lg:flex-row lg:items-start lg:gap-8 p-3 lg:p-6 w-full">
              {/* Column 1: Fridge Cabinet (izquierda-centro) */}
              <div className="w-full lg:w-[440px] xl:w-[480px] shrink-0">
                <FridgeView
                  items={items}
                  profileName={profileName}
                  onSelectItem={(item) => setSelectedItemForDetail(item)}
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                  onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
                  onOpenPhotoModal={() => setIsPhotoModalOpen(true)}
                  onNavigateToRecipes={() => setActiveTab('recipes')}
                />
              </div>

              {/* Column 2: Panel lateral derecho (~320px - 380px) con recetas sugeridas o detalle del alimento seleccionado */}
              <div className="hidden lg:block flex-1 min-w-0 sticky top-[80px]">
                <FridgeSidePanel
                  selectedItem={selectedItemForDetail}
                  items={items}
                  recipes={recipes}
                  onClearSelectedItem={() => setSelectedItemForDetail(null)}
                  onConsumeItem={handleConsumeItem}
                  onDiscardItem={handleDiscardItem}
                  onCookRecipe={handleCookRecipe}
                  onNavigateToRecipes={() => setActiveTab('recipes')}
                  onSelectItem={(item) => setSelectedItemForDetail(item)}
                />
              </div>
            </div>
          )}

          {activeTab === 'recipes' && (
            <div className="flex-1 p-3 lg:p-6 w-full">
              <RecipesView
                recipes={recipes}
                items={items}
                onCookRecipe={handleCookRecipe}
                showToast={showToast}
              />
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="flex-1 p-3 lg:p-6 w-full">
              <StatsView stats={stats} />
            </div>
          )}
        </main>
      </div>

        {/* Floating Nonna Chat */}
        <NonnaChat
          items={items}
          onOpenRecipes={() => setActiveTab('recipes')}
          onOpenAdd={() => setIsAddModalOpen(true)}
          isOpenExternal={isNonnaChatOpen}
          onOpenExternal={() => setIsNonnaChatOpen(true)}
          onCloseExternal={() => setIsNonnaChatOpen(false)}
        />

        {/* Bottom Navigation */}
        <BottomNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          recipesRescueCount={recipesRescueCount}
        />

        {/* Modals */}
        <FoodDetailModal
          item={selectedItemForDetail}
          onClose={() => setSelectedItemForDetail(null)}
          onConsume={handleConsumeItem}
          onDiscard={handleDiscardItem}
        />

        <AddFoodModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddItem}
        />

        <VoiceInputModal
          isOpen={isVoiceModalOpen}
          onClose={() => setIsVoiceModalOpen(false)}
          onAddMultiple={handleAddMultiple}
        />

        <PhotoInputModal
          isOpen={isPhotoModalOpen}
          onClose={() => setIsPhotoModalOpen(false)}
          onAddMultiple={(items) => handleAddMultiple(items, 'photo')}
        />

        <ProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          profileName={profileName}
          onSaveProfileName={handleSaveProfileName}
          familyCode={familyCode}
          onUpdateFamilyCode={handleUpdateFamilyCode}
          householdMembers={householdMembers}
          onUpdateHouseholdMembers={handleUpdateHouseholdMembers}
          onTriggerTestConsumptionPush={triggerConsumptionPush}
          onTriggerTestExpiryPush={triggerExpiryPush}
          expiryNotificationConfig={expiryNotificationConfig}
          consumptionNotificationConfig={consumptionNotificationConfig}
          onSaveNotificationConfigs={({ expiry, consumption }) => {
            setExpiryNotificationConfig(expiry);
            setConsumptionNotificationConfig(consumption);
            showToast('Preferencias guardadas');
          }}
          onResetFridge={handleResetFridge}
          userPreferences={userPreferences}
          onOpenPreferences={() => {
            setIsOnboardingEditing(true);
            setOnboardingPhase('preferences');
            setIsOnboardingOpen(true);
          }}
          onSavePreferences={handleSavePreferences}
          onOpenTutorial={() => {
            setIsOnboardingEditing(false);
            setOnboardingPhase('tutorial');
            setIsOnboardingOpen(true);
          }}
          onOpenTerms={() => {
            setIsOnboardingEditing(true);
            setOnboardingPhase('terms');
            setIsOnboardingOpen(true);
          }}
        />

        <CheckFridgeExitModal
          isOpen={isFridgeExitModalOpen}
          onClose={() => setIsFridgeExitModalOpen(false)}
          items={items}
          onConsumeItems={handleConsumeMultipleItems}
        />

        {/* Modal de la Nonna al abrir el logo */}
        <NonnaStoryModal
          isOpen={isNonnaStoryOpen}
          onClose={() => setIsNonnaStoryOpen(false)}
          onOpenChat={() => {
            setIsNonnaStoryOpen(false);
            setIsNonnaChatOpen(true);
          }}
        />

        {/* Flujo de onboarding y configuración de preferencias */}
        <OnboardingModal
          isOpen={isOnboardingOpen}
          onClose={() => {
            setIsOnboardingOpen(false);
            setIsOnboardingEditing(false);
            setOnboardingPhase('preferences');
          }}
          initialPreferences={userPreferences}
          onSavePreferences={handleSavePreferences}
          isEditing={isOnboardingEditing}
          initialPhase={onboardingPhase}
        />
      </div>
  );
}
