import { FoodItem } from '../types';
import { getExpiryInfo } from './expiry';

export interface BotResponse {
  text: string;
  sourceTag?:
    | 'ANMAT'
    | 'FoodKeeper'
    | 'ANMAT + FoodKeeper'
    | 'La Nonna (Cocina & Red)'
    | 'ANMAT (Inocuidad)'
    | 'La Nonna (Cocina & ANMAT)';
  quickAction?: {
    type: 'open_recipes' | 'open_add';
    label: string;
  };
}

/**
 * Knowledge Engine based on:
 * 1. FoodKeeper Database (USDA / Cornell University food storage guidelines)
 * 2. ANMAT Argentina (Guías de conservación, manipulación segura, 5 claves de inocuidad y Código Alimentario Argentino)
 * 3. Técnicas culinarias prácticas de la red (cómo cocinar alimentos básicos, cómo detectar descomposición y trucos de cocina)
 */
export function generateAnmatFoodKeeperResponse(
  query: string,
  fridgeItems: FoodItem[] = []
): BotResponse {
  const q = query.toLowerCase().trim();

  // ==========================================
  // SECCIÓN 1: CÓMO DETECTAR ALIMENTOS EN MAL ESTADO
  // ==========================================

  // Señales generales de alimentos en mal estado
  if (
    (q.includes('mal estado') || q.includes('esta feo') || q.includes('está feo') || q.includes('podrido') || q.includes('echado a perder') || q.includes('saber si sirve') || q.includes('saber si esta bien') || q.includes('como me doy cuenta')) &&
    !q.includes('cocinar')
  ) {
    if (q.includes('pollo') || q.includes('carne')) {
      return {
        sourceTag: 'ANMAT (Inocuidad)',
        text: `Signos de carne o pollo en mal estado (ANMAT):\n\n• Olor: Ácido, metálico o rancio (el pollo fresco casi no tiene olor).\n• Tacto: Si sentís una película resbaladiza, babosa o pegajosa, ¡descartalo!\n• Color: El pollo debe ser rosado pálido; la carne roja brillante. Si tienen tonos grisáceos o verdosos, están descompuestos.\n• Regla de oro ANMAT: "Ante la duda, al tacho". Nunca lo pruebes para testearlo.`,
      };
    }
    if (q.includes('pescado')) {
      return {
        sourceTag: 'ANMAT (Inocuidad)',
        text: `Cómo detectar pescado en mal estado (ANMAT / FoodKeeper):\n\n• Olor: Si huele fuerte a amoníaco o a pescado rancio, no sirve (debe oler a brisa marina suave).\n• Ojos: Deben ser brillantes y saltones; si están opacos o hundidos, no es fresco.\n• Agallas: Deben ser rojas o rosadas vivas, no marrones ni grisáceas.\n• Carne: Al presionar con el dedo debe volver de inmediato; si queda la hendidura, descartalo.`,
      };
    }
    if (q.includes('huevo')) {
      return {
        sourceTag: 'FoodKeeper',
        text: `Prueba del huevo en mal estado (FoodKeeper / ANMAT):\n\n• Prueba del agua: Poné el huevo en un vaso con agua fría. Si se hunde horizontal, está fresco. Si se para de punta, consumilo hoy. Si flota en la superficie, ¡descartalo directo por acumulación de gases!\n• Al cascarlo: Si la clara es muy líquida o la yema se rompe sola y huele a azufre, al tacho.`,
      };
    }
    if (q.includes('leche') || q.includes('crema') || q.includes('lacteo')) {
      return {
        sourceTag: 'ANMAT (Inocuidad)',
        text: `Lácteos en mal estado (ANMAT):\n\n• Leche: Si huele ácida, tiene grumos o se corta al calentar, está descompuesta.\n• Yogur o crema: Si se separa el líquido con olor agrio o ves moho en la superficie, no lo consumas.\n• ¡Atenti!: Hervir la leche cortada no destruye las toxinas bacterianas, descartala.`,
      };
    }
    if (q.includes('pan')) {
      return {
        sourceTag: 'ANMAT (Inocuidad)',
        text: `Pan con moho (Pauta ANMAT):\n\n• Si ves una manchita verde, blanca o gris de moho: ¡Descartá TODO el paquete o la pieza entera!\n• ¿Por qué?: El pan es poroso y las raíces microscópicas del hongo (micotoxinas) ya invadieron todo el interior aunque no las veas a simple vista.`,
      };
    }
    return {
      sourceTag: 'ANMAT (Inocuidad)',
      text: `Cómo saber si un alimento está en mal estado (ANMAT):\n\n• Vista: Cambios de color (tonos grisáceos, verdosos) o presencia de moho/baba.\n• Olfato: Aromas agrios, fermentados o a descomposición.\n• Textura: Superficies pegajosas, babosas o ablandamiento excesivo.\n• Regla ANMAT: Nunca pruebes un bocado para ver si está bueno; las bacterias patógenas no avisan con el gusto.`,
    };
  }

  // Moho en quesos y alimentos
  if (q.includes('moho') || q.includes('hongos') || q.includes('pelusa')) {
    return {
      sourceTag: 'ANMAT + FoodKeeper',
      text: `Qué hacer con el moho (ANMAT / FoodKeeper):\n\n• Quesos duros (sardo, parmesano): Cortá 2 cm alrededor y debajo del moho con cuchillo limpio; el resto se puede consumir.\n• Quesos blandos (ricotta, cremoso, queso untable), pan, frutas o sobras: Descartá TODO de inmediato, las raíces fúngicas se expanden por toda la humedad del alimento.`,
    };
  }

  // ==========================================
  // SECCIÓN 2: CÓMO COCINAR ALIMENTOS (TÉCNICAS DE LA RED & NONNA)
  // ==========================================

  // Cómo cocinar arroz
  if (q.includes('cocinar arroz') || q.includes('como se hace el arroz') || q.includes('hervir arroz') || (q.includes('arroz') && (q.includes('cocina') || q.includes('hace') || q.includes('proporcion') || q.includes('agua')))) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Cómo cocinar arroz blanco perfecto (La Nonna):\n\n• Proporción infalible: 1 taza de arroz por 2 tazas de agua con 1 cdita de sal.\n• Paso a paso: Dorá el arroz 1 min en una gotita de aceite, agregá el agua hirviendo, tapá y bajá el fuego a mínimo durante 15 a 18 minutos.\n• Secreto de la Nonna: ¡No lo revuelvas mientras se cocina para que no largue almidón y quede bien suelto! Dejalo reposar 5 min apagado.`,
    };
  }

  // Cómo cocinar huevos (pasado por agua, mollet, duro)
  if (q.includes('cocinar huevo') || q.includes('hervir huevo') || q.includes('huevo duro') || q.includes('huevo mollet') || q.includes('tiempo de hervor huevo')) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Tiempos para hervir huevos perfectos (desde agua hirviendo):\n\n• Pasado por agua (yema líquida, clara tierna): 4 a 5 minutos.\n• Huevo Mollet (yema cremosa, clara firme): 6 minutos.\n• Huevo duro tradicional: 9 a 10 minutos (más tiempo queda la yema grisácea por azufre).\n• Tip para pelar fácil: Pasalos directo a un bol con agua helada y cubitos de hielo apenas los saques.`,
    };
  }

  // Cómo cocinar papas / batatas
  if (q.includes('cocinar papa') || q.includes('hervir papa') || q.includes('cocinar batata') || q.includes('pure de papa') || q.includes('puré de papa')) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Cómo cocinar papas de diez (La Nonna):\n\n• Hervidas con piel: Ponelas desde agua fría con sal gruesa. Demoran de 20 a 30 minutos (según tamaño). Sabés que están listas cuando un cuchillo entra sin resistencia al centro.\n• Para el mejor puré: Hacelo en caliente, agregá leche tibia (nunca fría para que no quede chicloso) y un toque de manteca y nuez moscada.`,
    };
  }

  // Cómo cocinar fideos / pasta
  if (q.includes('cocinar fideos') || q.includes('hervir fideos') || q.includes('pasta al dente') || q.includes('cocinar pasta')) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Secretos italianos para cocinar pasta al dente:\n\n• Regla 100/10/1: 1 litro de agua + 10g de sal gruesa por cada 100g de pasta seca.\n• Hervor fuerte: Meté la pasta cuando el agua hierva a borbotones; nunca le agregues aceite al agua.\n• Al dente: Sacala 1 minuto antes de lo que dice el paquete y terminá de saltearla en la sartén con tu salsa y un cucharón del agua de cocción. ¡Queda cremosa!`,
    };
  }

  // Cómo cocinar verduras al vapor / hervidas
  if (q.includes('brocoli') || q.includes('brócoli') || q.includes('coliflor') || q.includes('verdura al vapor') || q.includes('hervir verdura')) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Tiempos de cocción de verduras al vapor o hervidas:\n\n• Brócoli / Coliflor en arbolitos: 5 a 7 minutos al vapor (deben quedar crujientes y verde brillante).\n• Zanahorias en rodajas: 8 a 10 minutos.\n• Espinacas / Acelgas: 2 a 3 minutos apenas marchiten.\n• Choque térmico: Si no las consumís en el momento, sumergilas en agua helada para fijar el color y cortar la cocción.`,
    };
  }

  // Cómo cocinar pechuga de pollo jugosa
  if ((q.includes('cocinar') || q.includes('hacer')) && q.includes('pollo')) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Cómo hacer pechuga de pollo jugosa (no seca):\n\n• Plancha o sartén bien caliente con unas gotitas de aceite.\n• Cocinala 5 a 6 minutos por lado a fuego medio sin pincharla (para que no pierda jugos).\n• Tapá la sartén los últimos 3 minutos para generar vapor y asegurar cocción interna completa (> 74°C según ANMAT) sin resecar la superficie.`,
    };
  }

  // Cómo cocinar legumbres (lentejas, garbanzos, porotos)
  if (q.includes('lentejas') || q.includes('garbanzos') || q.includes('porotos') || q.includes('legumbres')) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Cómo cocinar legumbres secas:\n\n• Lentejas: No necesitan remojo previo. Hervilas en agua con sal y laurel durante 25 a 30 minutos a fuego medio.\n• Garbanzos y Porotos: Remojalos 8 a 12 horas en abundante agua. Descartá esa agua y cocinalos con agua limpia durante 60 a 90 minutos hasta que estén tiernos como manteca.`,
    };
  }

  // ==========================================
  // SECCIÓN 3: TRUCOS DE COCINA & SUSTITUTOS
  // ==========================================

  // Con qué reemplazar el huevo
  if (q.includes('reemplazar el huevo') || q.includes('sustituir huevo') || q.includes('sin huevo')) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Con qué reemplazar 1 huevo en recetas:\n\n• En dulces (tortas/panqueques): 1/2 banana bien pisada o 3 cdas soperas de puré de manzana.\n• En masas o salados: 1 cda de semillas de chía o lino molidas hidratadas en 3 cdas de agua tibia (dejar reposar 10 min hasta que forme gel).\n• Para ligar rellenos: 2 cucharadas de maicena disueltas en un chorrito de agua o leche.`,
    };
  }

  // Con qué reemplazar la crema o manteca
  if (q.includes('reemplazar crema') || q.includes('reemplazar manteca') || q.includes('sin crema') || q.includes('sin manteca')) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Sustitutos caseros de crema y manteca:\n\n• Crema de leche para salsas: Procesá ricota con un chorrito de leche tibia, o usá leche con 1 cdita de almidón de maíz.\n• Manteca en tortas/budines: Reemplazala por aceite neutro (usá el 80% de la cantidad indicada de manteca). Quedan súper húmedos.`,
    };
  }

  // Cómo revivir pan duro
  if (q.includes('pan duro') || q.includes('revivir pan') || q.includes('pan de ayer')) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Cómo revivir el pan duro en 5 minutos (Magia de la Nonna):\n\n• Pasá la corteza del pan apenas por el chorrito de la canilla (sin empapar) y llevalo a horno fuerte a 200°C por 4 a 5 minutos. ¡Vuelve a salir crocante como recién horneado!\n• Si está muy duro: salen tostadas francesas con huevo y canela, o el clásico budín de pan casero.`,
    };
  }

  // Cebolla hace llorar los ojos
  if (q.includes('cebolla') && (q.includes('llorar') || q.includes('ojos') || q.includes('corte'))) {
    return {
      sourceTag: 'La Nonna (Cocina & Red)',
      text: `Por qué llorás al picar cebolla y cómo evitarlo:\n\n• Causa: Al cortar las células se libera sulfóxido de tiopropanal que irrita las lágrimas.\n• Truco infalible: Enfriá la cebolla 15 minutos en el freezer o heladera antes de picarla, y usá un cuchillo muy bien afilado (el corte limpio aplasta menos células).`,
    };
  }

  // ==========================================
  // SECCIÓN 4: FECHAS Y CONSERVACIÓN OFICIAL (ANMAT + FOODKEEPER)
  // ==========================================

  // Fechas en el envase
  if (
    q.includes('vencimiento') ||
    q.includes('preferentemente') ||
    q.includes('fecha') ||
    (q.includes('vence') && (q.includes('envase') || q.includes('significa') || q.includes('diferencia') || q.includes('después') || q.includes('despues')))
  ) {
    return {
      sourceTag: 'ANMAT',
      text: `Diferencia de fechas según la ANMAT (Código Alimentario Argentino):\n\n• "Fecha de vencimiento" (seguridad microbiológica): Pasada la fecha NO debe consumirse bajo ninguna circunstancia (lácteos, carnes, pastas frescas, fiambres).\n• "Consumir preferentemente antes de" (calidad organoléptica): Hasta esa fecha garantiza sabor y textura óptimos; luego no es tóxico si el envase está intacto, pero pierde aroma o vitaminas.\n• Plazo secundario: Al abrir el envase la fecha impresa no corre más; rige "consumir dentro de X días".`,
    };
  }

  // ¿Qué cocino hoy con lo que vence en mi heladera?
  if (
    q.includes('que cocino') ||
    q.includes('qué cocino') ||
    (q.includes('vence') && (q.includes('hoy') || q.includes('tengo') || q.includes('alimento') || q.includes('heladera'))) ||
    q.includes('salvar') ||
    q.includes('por vencer')
  ) {
    const expiring = fridgeItems.filter((item) => {
      const exp = getExpiryInfo(item.expiryDate);
      return exp.status === 'danger' || exp.status === 'warning';
    });

    if (expiring.length > 0) {
      const names = expiring.map((i) => i.name).join(', ');
      return {
        sourceTag: 'ANMAT + FoodKeeper',
        text: `¡Ojo, corazón! Tenés por vencer hoy o pronto: ${names}.\n\n• Recomendación ANMAT: No los dejes pasar la fecha de vencimiento; cocinalos a más de 70°C hoy mismo o llevalos al freezer en recipiente hermético.\n• Tocá abajo para ver qué recetas combinan justo estos ingredientes.`,
        quickAction: {
          type: 'open_recipes',
          label: 'Ver recetas para salvarlos',
        },
      };
    }

    if (fridgeItems.length > 0) {
      const names = fridgeItems.slice(0, 3).map((i) => i.name).join(', ');
      return {
        sourceTag: 'FoodKeeper',
        text: `¡Tu heladera viene al día! No tenés alimentos en riesgo hoy.\n\nTenés ${fridgeItems.length} alimentos guardados (como ${names}). Si querés cocinar ahora, mirá las recetas para aprovechar lo que tenés fresco.`,
        quickAction: {
          type: 'open_recipes',
          label: 'Ver recetas disponibles',
        },
      };
    }

    return {
      sourceTag: 'FoodKeeper',
      text: `¡Tu heladera está vacía por ahora! Cargá tus alimentos para que te avise antes de que se venzan y te recomiende recetas con lo que tenés en casa.`,
      quickAction: {
        type: 'open_add',
        label: '+ Cargar alimento',
      },
    };
  }

  // Carne picada y SUH
  if (q.includes('carne picada') || q.includes('suh') || q.includes('hamburguesa') || q.includes('molida')) {
    return {
      sourceTag: 'ANMAT + FoodKeeper',
      text: `Carne picada y SUH (Alerta ANMAT / FoodKeeper):\n\n• Conservación: Solo 1 a 2 días en heladera (≤ 5°C); en freezer dura 3 a 4 meses.\n• Cocción 100% segura: Cocinala COMPLETAMENTE hasta que no quede nada rosado en el centro (> 71°C).\n• Prevención vital: Nunca darle carne picada a menores de 5 años si no está súper cocida, para evitar el Síndrome Urémico Hemolítico (SUH).`,
    };
  }

  // Pollo y aves
  if (q.includes('pollo') || q.includes('pavo') || q.includes('ave')) {
    if (q.includes('cocido') || q.includes('sobra')) {
      return {
        sourceTag: 'FoodKeeper',
        text: `Pollo cocido (FoodKeeper / ANMAT):\n\n• Heladera (≤ 5°C): 3 a 4 días en táper hermético.\n• Freezer (-18°C): 4 a 6 meses.\n• Tip ANMAT: No dejes las sobras tibias más de 2 horas afuera; llevalas a la heladera apenas baje el vapor.`,
      };
    }
    return {
      sourceTag: 'ANMAT + FoodKeeper',
      text: `Pollo crudo (FoodKeeper / ANMAT):\n\n• Heladera: 1 a 2 días máximo en el estante inferior (para evitar goteos).\n• Freezer: 9 meses (en presas) o 1 año (entero).\n• Regla ANMAT: NUNCA laves el pollo crudo bajo la canilla; las bacterias salpican la bacha y la mesada.`,
    };
  }

  // Carne roja
  if (q.includes('carne') || q.includes('vaca') || q.includes('bife') || q.includes('asado') || q.includes('cerdo')) {
    return {
      sourceTag: 'FoodKeeper',
      text: `Carne roja en piezas (FoodKeeper / ANMAT):\n\n• Heladera: 3 a 5 días en envase hermético en la parte más fría.\n• Freezer: 6 a 12 meses a -18°C.\n• Tip ANMAT: Si la congelás, porcionala en paquetitos con fecha antes de meterla al freezer.`,
    };
  }

  // Pescados y mariscos
  if (q.includes('pescado') || q.includes('marisco') || q.includes('atun') || q.includes('merluza') || q.includes('salmon')) {
    return {
      sourceTag: 'ANMAT + FoodKeeper',
      text: `Pescados y mariscos (ANMAT / FoodKeeper):\n\n• Pescado crudo: 1 a 2 días en heladera bien frío.\n• Freezer: 6 meses a -18°C.\n• Pescado cocido: 3 a 4 días en heladera.\n• Norma ANMAT: Debe oler a mar fresco y tener carne firme. Si huele a amoníaco, descartalo.`,
    };
  }

  // Huevos
  if (q.includes('huevo') || q.includes('huevos')) {
    return {
      sourceTag: 'ANMAT + FoodKeeper',
      text: `Huevos (Guía ANMAT / FoodKeeper):\n\n• Duración: 3 a 5 semanas en heladera (en estantes, no en la puerta donde oscila el calor).\n• Lavado: NO los laves antes de guardarlos (rompe la cutícula protectora); lavalos recién al momento de usarlos.\n• Huevos duros: Duran hasta 7 días en heladera.`,
    };
  }

  // Lácteos
  if (q.includes('leche') || q.includes('yogur') || q.includes('yogurt') || q.includes('lacteo')) {
    return {
      sourceTag: 'ANMAT + FoodKeeper',
      text: `Lácteos abiertos (ANMAT / FoodKeeper):\n\n• Leche fluida abierta: 3 a 5 días en heladera (estante medio, nunca en la puerta).\n• Yogur abierto: 7 a 10 días bien tapado.\n• Alerta ANMAT: Si cambia de olor, se corta o tiene grumos, descartalo de inmediato.`,
    };
  }

  // Quesos
  if (q.includes('queso') || q.includes('ricotta') || q.includes('mozzarella') || q.includes('cremoso')) {
    return {
      sourceTag: 'FoodKeeper',
      text: `Quesos (FoodKeeper / ANMAT):\n\n• Blandos (ricotta, queso crema, mozzarella fresca): 5 a 7 días en heladera una vez abiertos.\n• Cremoso / Cuartirolo: 1 a 2 semanas bien tapado. ¡Se puede congelar en cubitos!\n• Duros (sardo, parmesano): 3 a 4 semanas abiertos; hasta 6 meses en freezer.`,
    };
  }

  // Sobras, arroz y pastas
  if (q.includes('arroz') || q.includes('fideos') || q.includes('pasta') || q.includes('sobra') || q.includes('taper') || q.includes('tupper')) {
    return {
      sourceTag: 'ANMAT + FoodKeeper',
      text: `Sobras, arroz y pastas (ANMAT / FoodKeeper):\n\n• Duración: 3 a 4 días en táper hermético en heladera (≤ 5°C).\n• Alerta ANMAT: El arroz cocido dejado a temperatura ambiente desarrolla la bacteria *Bacillus cereus*. Guardalo en la heladera antes de las 2 horas de cocinado.\n• Recalentado: Una sola vez y bien caliente en toda la porción.`,
    };
  }

  // Descongelación segura
  if (q.includes('descongelar') || q.includes('congelar') || q.includes('temperatura') || q.includes('zona de peligro') || q.includes('freezer')) {
    return {
      sourceTag: 'ANMAT',
      text: `Reglas de descongelación segura (ANMAT):\n\n• 3 formas seguras: 1) En la heladera (la ideal), 2) En microondas (cocinando inmediatamente), 3) Cocción directa.\n• NUNCA a temperatura ambiente: Entre 5°C y 60°C las bacterias se multiplican en minutos.\n• ¡Regla inviolable!: Alimento descongelado NO se vuelve a congelar crudo. Cocinalo y recién cocido podés volver a freezarlo.`,
    };
  }

  // Latas y conservas
  if (q.includes('lata') || q.includes('enlatado') || q.includes('conserva') || q.includes('botulismo') || q.includes('hinchad') || q.includes('abollad')) {
    return {
      sourceTag: 'ANMAT',
      text: `Latas y conservas (ANMAT):\n\n• Peligro de Botulismo: Si la lata está hinchada, abollada, oxidada o larga gas al abrir, ¡descartala directo sin probar!\n• Conservas abiertas: Nunca guardes la lata abierta en la heladera; pasá el sobrante a un frasco de vidrio o plástico con tapa. Consumir dentro de 3 a 4 días.`,
    };
  }

  // Default response
  return {
    sourceTag: 'La Nonna (Cocina & ANMAT)',
    text: `Consejo de la Nonna (Cocina, FoodKeeper & ANMAT):\n\n• ¿Querés saber cómo cocinar un alimento, cómo saber si está en mal estado o cuánto dura en la heladera?\n• Preguntame lo que quieras (ej: "cómo cocinar arroz", "cómo saber si el pollo está feo", "diferencia de vencimiento" o "con qué reemplazo el huevo").`,
  };
}
