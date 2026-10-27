export type FoodCategory = 'verduras' | 'lacteos' | 'carnes' | 'sobras' | 'frutas' | 'otros';

export type ShelfType = 'top' | 'middle' | 'crisper' | 'door';

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  quantity: string;
  expiryDate: string; // YYYY-MM-DD
  shelf: ShelfType;
  iconName: string;
  emoji: string;
  colorAccent: string;
  notes?: string;
  addedAt: string;
}

export type ExpiryStatus = 'fresh' | 'warning' | 'danger';

export interface ExpiryInfo {
  status: ExpiryStatus;
  daysRemaining: number;
  label: string;
  colorHex: string;
  textColor: string;
  badgeBg: string;
  auraClass: string;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  category?: FoodCategory;
  isAvailable?: boolean;
  linkedItemId?: string;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  timeMinutes: number;
  difficulty: 'Fácil' | 'Media' | 'Rápida';
  servings: number;
  caloriesApprox: number;
  ingredients: RecipeIngredient[];
  nonnaSecret: string;
  steps: string[];
  salvagedCategory: FoodCategory;
}

export interface WasteCategoryStat {
  category: FoodCategory;
  label: string;
  percentage: number;
  savedCount: number;
  wasteCount: number;
  color: string;
  nonnaTip: string;
}

export interface StatsData {
  savedThisMonth: number;
  wastedThisMonth: number;
  estimatedSavingsPesos: number;
  savedKg: number;
  avoidedCo2Kg: number;
  streakDays: number;
  categories: WasteCategoryStat[];
}

export interface ChatMessage {
  id: string;
  sender: 'nonna' | 'user';
  text: string;
  timestamp: string;
  quickAction?: {
    type: 'open_recipes' | 'open_add';
    label: string;
  };
}

export type FoodPreference = 'Como cualquier cosa' | 'Vegetariano' | 'Vegano' | 'Pescetariano';

export type FoodRestriction =
  | 'Sin gluten (celíaco)'
  | 'Sin lactosa'
  | 'Apto embarazadas'
  | 'Diabetes'
  | 'Sin frutos secos'
  | 'Sin huevo'
  | 'Sin mariscos'
  | 'Bajo en sodio / hipertensión'
  | 'Ninguna';

export type SpecialDiet =
  | 'Keto'
  | 'Low carb'
  | 'Alta en proteína'
  | 'Mediterránea'
  | 'Sin azúcar agregada'
  | 'Ninguna';

export type ShoppingCategory =
  | 'Frutas y verduras'
  | 'Carnes'
  | 'Pescados'
  | 'Lácteos'
  | 'Huevos'
  | 'Panificados'
  | 'Fiambres'
  | 'Legumbres y cereales'
  | 'Pastas y arroz'
  | 'Congelados'
  | 'Bebidas'
  | 'Snacks y dulces';

export type ShoppingFrequency =
  | 'Todos los días'
  | '2–3 veces por semana'
  | 'Una vez por semana'
  | 'Cada 2 semanas'
  | 'Una vez al mes';

export type ShoppingDay = 'Lun' | 'Mar' | 'Mié' | 'Jue' | 'Vie' | 'Sáb' | 'Dom' | 'No tengo un día fijo';

export interface UserPreferences {
  foodPreference: FoodPreference | null;
  restrictions: FoodRestriction[];
  specialDiets: SpecialDiet[];
  habitualShopping: ShoppingCategory[];
  shoppingFrequency: ShoppingFrequency | null;
  shoppingDay: ShoppingDay | null;
  dataSharingConsent?: boolean | null;
  termsAccepted?: boolean;
}

