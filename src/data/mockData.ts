import { FoodItem, Recipe, StatsData, UserPreferences } from '../types';
import { getDateAfterDays, getTodayDateString } from '../utils/expiry';

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  foodPreference: 'Como cualquier cosa',
  restrictions: ['Ninguna'],
  specialDiets: ['Ninguna'],
  habitualShopping: [
    'Frutas y verduras',
    'Lácteos',
    'Huevos',
    'Panificados',
    'Pastas y arroz',
  ],
  shoppingFrequency: 'Una vez por semana',
  shoppingDay: 'Sáb',
  dataSharingConsent: null,
  termsAccepted: false,
};

// Initial food items: The fridge starts completely empty!
export const INITIAL_FOOD_ITEMS: FoodItem[] = [];

// Sample demo items for optional preview/testing only
export const SAMPLE_DEMO_ITEMS: FoodItem[] = [
  {
    id: 'item-1',
    name: 'Espinacas frescas',
    category: 'verduras',
    quantity: '1 atado',
    expiryDate: getTodayDateString(), // Vence hoy! -> Red pulse aura
    shelf: 'crisper',
    iconName: 'spinach',
    emoji: '🥬',
    colorAccent: '#2E7D32',
    notes: 'Para saltear o hacer tarta/ñoquis',
    addedAt: '2026-10-16',
  },
  {
    id: 'item-2',
    name: 'Ricotta fresca',
    category: 'lacteos',
    quantity: '350 g',
    expiryDate: getTodayDateString(), // Vence hoy! -> Red pulse aura
    shelf: 'top',
    iconName: 'cheese',
    emoji: '🧀',
    colorAccent: '#F59E0B',
    notes: 'Ideal para relleno de pasta o panqueques',
    addedAt: '2026-10-15',
  },
  {
    id: 'item-3',
    name: 'Pechuga de pollo',
    category: 'carnes',
    quantity: '500 g',
    expiryDate: getDateAfterDays(2), // Vence en 2 días -> Yellow aura
    shelf: 'middle',
    iconName: 'meat',
    emoji: '🍗',
    colorAccent: '#DC2626',
    notes: 'Fileteada, guardar en recipiente hermético',
    addedAt: '2026-10-17',
  },
  {
    id: 'item-4',
    name: 'Tomates perita',
    category: 'verduras',
    quantity: '4 un',
    expiryDate: getDateAfterDays(2), // Vence en 2 días -> Yellow aura
    shelf: 'crisper',
    iconName: 'tomato',
    emoji: '🍅',
    colorAccent: '#E11D48',
    notes: 'Maduros y jugosos',
    addedAt: '2026-10-14',
  },
  {
    id: 'item-5',
    name: 'Queso cremoso',
    category: 'lacteos',
    quantity: '300 g',
    expiryDate: getDateAfterDays(3), // Vence en 3 días -> Yellow aura
    shelf: 'top',
    iconName: 'cheese-wedge',
    emoji: '🧀',
    colorAccent: '#FBBF24',
    notes: 'Excelente para gratinar',
    addedAt: '2026-10-16',
  },
  {
    id: 'item-6',
    name: 'Huevos de campo',
    category: 'lacteos',
    quantity: '6 un',
    expiryDate: getDateAfterDays(12), // Fresco -> Green aura
    shelf: 'door',
    iconName: 'egg',
    emoji: '🥚',
    colorAccent: '#F97316',
    notes: 'Guardar con la punta hacia abajo',
    addedAt: '2026-10-15',
  },
  {
    id: 'item-7',
    name: 'Zanahorias',
    category: 'verduras',
    quantity: '3 un',
    expiryDate: getDateAfterDays(8), // Fresco -> Green aura
    shelf: 'crisper',
    iconName: 'carrot',
    emoji: '🥕',
    colorAccent: '#EA580C',
    notes: 'En el cajón con servilleta de papel',
    addedAt: '2026-10-16',
  },
  {
    id: 'item-8',
    name: 'Arroz cocido (sobra)',
    category: 'sobras',
    quantity: '1 táper (2 porc.)',
    expiryDate: getDateAfterDays(4), // Fresco -> Green aura
    shelf: 'top',
    iconName: 'bowl',
    emoji: '🍲',
    colorAccent: '#84CC16',
    notes: 'Listo para saltear o crocantes',
    addedAt: '2026-10-18',
  },
  {
    id: 'item-9',
    name: 'Leche entera',
    category: 'lacteos',
    quantity: '1 litro',
    expiryDate: getDateAfterDays(6), // Fresco -> Green aura
    shelf: 'door',
    iconName: 'milk',
    emoji: '🥛',
    colorAccent: '#3B82F6',
    notes: 'En la puerta de la heladera',
    addedAt: '2026-10-18',
  },
];

export const INITIAL_RECIPES: Recipe[] = [
  {
    id: 'rec-1',
    title: 'Ñoquis de ricotta y espinaca gratinados',
    subtitle: 'Salva tu ricotta y espinacas en un clásico reconfortante de domingo',
    imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    timeMinutes: 25,
    difficulty: 'Fácil',
    servings: 3,
    caloriesApprox: 420,
    salvagedCategory: 'lacteos',
    nonnaSecret: 'Escurrí bien las espinacas estrujándolas con un repasador limpio. Si la mezcla queda húmeda necesitarás más harina y los ñoquis quedarán pesados.',
    ingredients: [
      { name: 'Ricotta fresca', amount: '350 g', category: 'lacteos', isAvailable: true, linkedItemId: 'item-2' },
      { name: 'Espinacas frescas', amount: '1 atado', category: 'verduras', isAvailable: true, linkedItemId: 'item-1' },
      { name: 'Queso cremoso o rallado', amount: '100 g', category: 'lacteos', isAvailable: true, linkedItemId: 'item-5' },
      { name: 'Huevos de campo', amount: '1 un', category: 'lacteos', isAvailable: true, linkedItemId: 'item-6' },
      { name: 'Harina común', amount: '150 g', category: 'otros', isAvailable: false },
      { name: 'Nuez moscada y sal', amount: 'al gusto', category: 'otros', isAvailable: false },
    ],
    steps: [
      'Cocinar las espinacas apenas 2 minutos al vapor, escurrirlas con fuerza y picarlas finitas.',
      'En un bol grande, mezclar la ricotta con la espinaca, el huevo, una pizca de nuez moscada y sal.',
      'Incorporar la harina de a poco con una espátula hasta formar una masa suave que apenas se pegue.',
      'Formar bolitas con dos cucharas y echarlas en agua hirviendo con sal. Cuando flotan, retirar con espumadera.',
      'Pasar a una fuente para horno, cubrir con trozos de queso cremoso y gratinar 6 minutos a horno fuerte.'
    ]
  },
  {
    id: 'rec-2',
    title: 'Pollo al limón con tomates confitados',
    subtitle: 'Aprovechá la pechuga y los tomates maduros con un toque cítrico',
    imageUrl: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80',
    timeMinutes: 20,
    difficulty: 'Rápida',
    servings: 2,
    caloriesApprox: 380,
    salvagedCategory: 'carnes',
    nonnaSecret: 'Dorá bien el pollo a fuego vivo antes de tapar la sartén. Los tomates perita maduros liberan su propio jugo y forman una salsa caramelizada irresistible.',
    ingredients: [
      { name: 'Pechuga de pollo', amount: '500 g', category: 'carnes', isAvailable: true, linkedItemId: 'item-3' },
      { name: 'Tomates perita', amount: '4 un', category: 'verduras', isAvailable: true, linkedItemId: 'item-4' },
      { name: 'Aceite de oliva', amount: '2 cdas', category: 'otros', isAvailable: false },
      { name: 'Limón y orégano', amount: '1 un', category: 'otros', isAvailable: false },
      { name: 'Diente de ajo', amount: '1 un', category: 'verduras', isAvailable: false },
    ],
    steps: [
      'Cortar la pechuga en tiras gruesas y salpimentar con unas gotas de limón.',
      'En una sartén bien caliente con aceite de oliva y un diente de ajo machacado, dorar el pollo 3 minutos por lado.',
      'Cortar los tomates al medio y agregarlos a la sartén junto con orégano fresco.',
      'Bajar a fuego medio, tapar y cocinar 8 minutos hasta que los tomates estén tiernos y la salsa concentrada.',
      'Servir caliente rociado con aceite crudo.'
    ]
  },
  {
    id: 'rec-3',
    title: 'Tortilla esponjosa de espinaca y queso derretido',
    subtitle: 'El salvavidas perfecto para cenar rápido usando lo que vence hoy',
    imageUrl: 'https://images.unsplash.com/photo-1584776296944-ab6fb57b0bdd?auto=format&fit=crop&w=800&q=80',
    timeMinutes: 15,
    difficulty: 'Fácil',
    servings: 2,
    caloriesApprox: 310,
    salvagedCategory: 'verduras',
    nonnaSecret: 'Batí los huevos con una cucharada de leche fría para que la tortilla quede aireada y súper cremosa por dentro.',
    ingredients: [
      { name: 'Espinacas frescas', amount: '1 atado', category: 'verduras', isAvailable: true, linkedItemId: 'item-1' },
      { name: 'Huevos de campo', amount: '4 un', category: 'lacteos', isAvailable: true, linkedItemId: 'item-6' },
      { name: 'Queso cremoso', amount: '150 g', category: 'lacteos', isAvailable: true, linkedItemId: 'item-5' },
      { name: 'Aceite y sal', amount: 'al gusto', category: 'otros', isAvailable: false },
    ],
    steps: [
      'Saltear las espinacas en sartén con apenas una gota de aceite por 2 minutos hasta que reduzcan.',
      'Batir los 4 huevos enérgicamente con sal, pimienta y una cucharadita de leche.',
      'Integrar las espinacas tibias al huevo batido.',
      'Verter la mitad de la mezcla en una sartén antiadherente caliente, colocar el queso en el centro y cubrir con el resto de huevo.',
      'Cocinar 4 minutos de un lado a fuego bajo, dar vuelta con ayuda de un plato y cocinar 2 minutos más.'
    ]
  },
  {
    id: 'rec-4',
    title: 'Wok salteado de arroz con vegetales y zanahoria',
    subtitle: 'Transformá el arroz de ayer en un plato crujiente y aromático',
    imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    timeMinutes: 12,
    difficulty: 'Rápida',
    servings: 2,
    caloriesApprox: 340,
    salvagedCategory: 'sobras',
    nonnaSecret: 'El arroz frío de heladera es el mejor para saltear porque no se desarma ni se hace puré. Usá la sartén a máxima potencia.',
    ingredients: [
      { name: 'Arroz cocido (sobra)', amount: '1 táper', category: 'sobras', isAvailable: true, linkedItemId: 'item-8' },
      { name: 'Zanahorias', amount: '2 un', category: 'verduras', isAvailable: true, linkedItemId: 'item-7' },
      { name: 'Huevos de campo', amount: '2 un', category: 'lacteos', isAvailable: true, linkedItemId: 'item-6' },
      { name: 'Salsa de soja o aceite', amount: '2 cdas', category: 'otros', isAvailable: false },
    ],
    steps: [
      'Rallar o cortar las zanahorias en finos bastones.',
      'Calentar la sartén con un chorrito de aceite y saltear la zanahoria durante 3 minutos hasta que esté tierna.',
      'Empujar las verduras a un costado, romper los 2 huevos en el espacio libre y revolverlos rápidamente tipo revuelto.',
      'Incorporar el arroz frío desgranado con las manos y saltear a fuego fuerte por 4 minutos.',
      'Terminar con salsa de soja y pimienta negra recién molida.'
    ]
  }
];

export const INITIAL_STATS: StatsData = {
  savedThisMonth: 38,
  wastedThisMonth: 2,
  estimatedSavingsPesos: 48500, // ARS
  savedKg: 14.8,
  avoidedCo2Kg: 32.5,
  streakDays: 14,
  categories: [
    {
      category: 'verduras',
      label: 'Verduras',
      percentage: 38,
      savedCount: 16,
      wasteCount: 1,
      color: '#4ADE80',
      nonnaTip: 'Guardalas lavadas y bien secas envueltas en servilletas de papel dentro del cajón crisper.'
    },
    {
      category: 'lacteos',
      label: 'Lácteos',
      percentage: 26,
      savedCount: 11,
      wasteCount: 1,
      color: '#FBBF24',
      nonnaTip: 'Mantené los lácteos en el estante superior o medio, nunca en la puerta donde la temperatura oscila.'
    },
    {
      category: 'carnes',
      label: 'Carnes',
      percentage: 18,
      savedCount: 6,
      wasteCount: 0,
      color: '#F87171',
      nonnaTip: 'Si no vas a cocinar la carne en 48hs, porcionala en bolsitas y freezala con fecha escrita.'
    },
    {
      category: 'sobras',
      label: 'Sobras',
      percentage: 12,
      savedCount: 5,
      wasteCount: 0,
      color: '#A3E635',
      nonnaTip: 'Etiquetá siempre los tápers con fecha. Las sobras se consumen siempre dentro de los 3 días.'
    },
    {
      category: 'frutas',
      label: 'Frutas / Otros',
      percentage: 6,
      savedCount: 4,
      wasteCount: 0,
      color: '#FB923C',
      nonnaTip: 'Mantené las manzanas y bananas separadas del resto porque emiten etileno y maduran todo rápido.'
    }
  ]
};

export const NONNA_KNOWLEDGE_BASE: { keywords: string[]; response: string }[] = [
  {
    keywords: ['pollo', 'carne', 'cuanto dura', 'crudo', 'cocido'],
    response: '¡Mamma mia, qué buena pregunta! El pollo crudo dura de 1 a 2 días en la parte más fría de la heladera (estante medio o bajo). Si no lo vas a cocinar hoy, llevalo al freezer directo bien envuelto en film. Si ya está cocinado, aguanta de 3 a 4 días en táper hermético.'
  },
  {
    keywords: ['revivir', 'marchita', 'lechuga', 'espinaca', 'apio', 'zanahoria'],
    response: '¡Tesoro, nunca las tires! Sumergí las verduras marchitas (espinaca, hojas verdes, apio o zanahorias) en un bol con agua bien helada y 3 cubitos de hielo durante 20 minutos. Las paredes celulares absorben el agua y vuelven a estar crujientes como recién cosechadas.'
  },
  {
    keywords: ['arroz', 'sobras', 'fideos', 'pasta', 'taper'],
    response: '¡Un clásico de la cocina de aprovechamiento! Con arroz podés armar arancini (croquetas con corazón de queso cremoso pasadas por huevo y pan rallado al horno) o una tortilla rápida con 2 huevos. Con fideos sobrantes, saltealos con ajo, aceite de oliva y queso rallado.'
  },
  {
    keywords: ['huevo', 'huevos', 'flota', 'bueno', 'fresco'],
    response: 'El truco infalible de la Nonna: poné el huevo en un vaso con agua fría. Si se va al fondo y queda acostado, está fresquísimo. Si se para de punta, consumilo pronto. ¡Si flota en la superficie, descartalo porque ya juntó cámara de aire!'
  },
  {
    keywords: ['congelar', 'freezer', 'queso', 'leche'],
    response: '¡Casi todo se puede congelar si se hace bien! El queso cremoso o muzarella rallado o cortado en cubos se congela perfecto. La manteca también. La leche se puede freezar dejando 2 cm de espacio libre en la botella porque se expande.'
  },
  {
    keywords: ['olor', 'mal olor', 'limpiar', 'bicarbonato', 'limon'],
    response: 'Poné un platito con 2 cucharadas de bicarbonato de sodio o medio limón con clavos de olor en el estante del medio. Absorbe todos los olores de la heladera de forma 100% natural.'
  }
];
