import React, { useState, useRef, useEffect } from 'react';
import { FoodItem } from '../types';
import { generateAnmatFoodKeeperResponse, BotResponse } from '../utils/anmatFoodKeeperEngine';
import { X, Send, Sparkles, ShieldCheck, ArrowRight, ExternalLink } from 'lucide-react';
import { NONNA_AVATAR_DATA_URI } from '../assets/nativeAssets';

interface NonnaChatProps {
  items: FoodItem[];
  isOpenExternal?: boolean;
  onOpenExternal?: () => void;
  onCloseExternal?: () => void;
  onOpenRecipes?: () => void;
  onOpenAdd?: () => void;
}

interface Message {
  id: string;
  sender: 'user' | 'nonna';
  text: string;
  time: string;
  sourceTag?: string;
  quickAction?: {
    type: 'open_recipes' | 'open_add';
    label: string;
  };
}

interface QuestionCategory {
  id: string;
  name: string;
  emoji: string;
  questions: string[];
}

const QUESTION_CATEGORIES: QuestionCategory[] = [
  {
    id: 'cocina',
    name: 'Cocina fácil',
    emoji: '🍳',
    questions: [
      '¿Cómo cocinar el arroz para que quede bien suelto?',
      '¿Cuántos minutos hervir un huevo duro o mollet?',
      '¿Cómo cocinar pechuga de pollo para que no quede seca?',
      '¿Cómo hacer para que la pasta quede bien al dente?',
      '¿Cómo hacer un puré de papas cremoso y sin grumos?',
    ],
  },
  {
    id: 'mal_estado',
    name: '¿En mal estado?',
    emoji: '⚠️',
    questions: [
      '¿Cómo saber si el pollo o la carne están en mal estado?',
      '¿Cómo saber si un huevo crudo está podrido?',
      '¿Se puede comer pan con moho sacándole la parte fea?',
      '¿Qué hago con una lata hinchada o abollada?',
      '¿Cómo saber si el pescado fresco está pasado?',
    ],
  },
  {
    id: 'anmat',
    name: 'ANMAT & Fechas',
    emoji: '🛡️',
    questions: [
      "¿Qué diferencia hay entre 'vence' y 'consumir preferentemente'?",
      '¿Cuánto dura el pollo crudo y cocido en heladera?',
      '¿Es peligroso comer carne picada un poco rosada?',
      '¿Cómo descongelar carne de forma segura?',
      '¿Cuánto duran las sobras de arroz en la heladera?',
    ],
  },
  {
    id: 'trucos',
    name: 'Trucos de cocina',
    emoji: '✨',
    questions: [
      '¿Con qué puedo reemplazar el huevo en una receta dulce?',
      '¿Cómo revivir el pan duro de ayer para que quede crocante?',
      '¿Cómo hacer para que la cebolla no me haga llorar?',
      '¿Cómo recuperar hojas de lechuga o espinaca marchitas?',
    ],
  },
];

export const NonnaChat: React.FC<NonnaChatProps> = ({
  items,
  isOpenExternal,
  onOpenExternal,
  onCloseExternal,
  onOpenRecipes,
  onOpenAdd,
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = isOpenExternal !== undefined ? isOpenExternal : internalIsOpen;
  const [activeCategory, setActiveCategory] = useState<string>('cocina');

  const handleToggle = () => {
    if (isOpen) {
      if (onCloseExternal) {
        onCloseExternal();
      } else {
        setInternalIsOpen(false);
      }
    } else {
      if (onOpenExternal) {
        onOpenExternal();
      } else {
        setInternalIsOpen(true);
      }
    }
  };

  const handleClose = () => {
    if (onCloseExternal) {
      onCloseExternal();
    } else {
      setInternalIsOpen(false);
    }
  };

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'nonna',
      text: '¡Ciao bambina/o! Soy la Nonna 👵. Te doy respuestas cortas, directas y al grano sobre:\n\n• Cómo cocinar fácil (arroz suelto, huevos en su punto, pastas, carnes)\n• Cómo saber si un alimento está en mal estado (carnes, huevos, pan con moho, latas)\n• Fechas de envase y pautas oficiales de ANMAT (Argentina) y FoodKeeper\n• Trucos caseros y reemplazos de ingredientes\n\n¿Qué querés consultar hoy en la cocina?',
      time: 'Ahora',
      sourceTag: 'Cocina & ANMAT + FoodKeeper',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleAsk = async (query: string) => {
    if (!query.trim()) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      time: 'Ahora',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    let responseData: BotResponse | null = null;

    try {
      // 1. Try server-side Gemini API route first
      const res = await fetch('/api/nonna-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query, fridgeItems: items }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.reply && !data.useFallback) {
          responseData = {
            text: data.reply,
            sourceTag: (data.sourceTag as any) || 'ANMAT + FoodKeeper',
          };
        }
      }
    } catch {
      // Network or server error, smoothly fallback below
    }

    // 2. If server API returned fallback or failed, use local FoodKeeper + ANMAT engine
    if (!responseData) {
      // Small natural pause for realistic conversational rhythm
      await new Promise((resolve) => setTimeout(resolve, 350));
      responseData = generateAnmatFoodKeeperResponse(query, items);
    }

    const nonnaMsg: Message = {
      id: `n-${Date.now()}`,
      sender: 'nonna',
      text: responseData.text,
      time: 'Ahora',
      sourceTag: responseData.sourceTag,
      quickAction: responseData.quickAction,
    };

    setMessages((prev) => [...prev, nonnaMsg]);
    setIsTyping(false);
  };

  const handleQuickAction = (action?: { type: 'open_recipes' | 'open_add'; label: string }) => {
    if (!action) return;
    handleClose();
    if (action.type === 'open_recipes' && onOpenRecipes) {
      onOpenRecipes();
    } else if (action.type === 'open_add' && onOpenAdd) {
      onOpenAdd();
    }
  };

  return (
    <>
      {/* Bot de la Nonna: Solo la cara de una abuelita con un signo de pregunta */}
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Bot de la Nonna"
        className={`fixed bottom-38 right-4 lg:bottom-6 lg:right-6 z-50 w-14 h-14 rounded-full bg-[#FAF6EF] transition-all duration-300 flex items-center justify-center cursor-pointer select-none group ${
          isOpen
            ? 'scale-105 shadow-[0_10px_28px_rgba(255,90,31,0.45)] ring-4 ring-[#FF5A1F]/30'
            : 'shadow-[0_8px_25px_rgba(255,90,31,0.36)] hover:scale-110 active:scale-95'
        }`}
      >
        <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#FF5A1F] bg-[#F1EBDB] shadow-inner flex items-center justify-center group-hover:rotate-3 transition-transform">
          <img
            src={NONNA_AVATAR_DATA_URI}
            alt="Cara de la abuelita Nonna"
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        </div>
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center text-[10px] font-black border-2 border-white shadow-md animate-pulse">
          ?
        </span>
      </button>

      {/* Ventana Flotante del Chat */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="nonna-chat-title"
          className="fixed bottom-24 right-4 sm:right-6 z-50 w-[92vw] sm:w-[410px] h-[540px] max-h-[80vh] bg-white rounded-3xl shadow-[0_16px_50px_rgba(0,0,0,0.22)] border border-stone-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
        >
          {/* Header del Chat */}
          <div className="p-3.5 bg-gradient-to-r from-[#FAF6EF] to-[#F5ECE1] border-b border-[#EFE7D8] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#FF5A1F] bg-[#F1EBDB] shadow-xs flex items-center justify-center">
                  <img
                    src={NONNA_AVATAR_DATA_URI}
                    alt="Nonna Avatar"
                    className="w-full h-full object-cover select-none"
                  />
                </div>
                <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center text-[8px] font-black border border-white">
                  ?
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5 leading-none">
                  <h3 id="nonna-chat-title" className="font-display font-bold text-sm text-stone-900 leading-tight">
                    Nonna
                  </h3>
                  <span className="text-[9px] bg-orange-100 text-[#FF5A1F] font-bold px-1.5 py-0.2 rounded-full">
                    En línea
                  </span>
                </div>
                <span className="text-[10px] text-[#546538] font-bold flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="w-3 h-3 text-[#546538]" />
                  <span>Guías ANMAT (Argentina) & FoodKeeper</span>
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar chat de la Nonna"
              className="w-8 h-8 rounded-full bg-white hover:bg-stone-100 text-stone-600 flex items-center justify-center transition-colors cursor-pointer border border-stone-200/80 shadow-2xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Area de Mensajes */}
          <div className="flex-1 p-3.5 overflow-y-auto no-scrollbar space-y-3 bg-[#FCFBF9]">
            {/* Banner explicativo de fuentes confiables */}
            <div className="p-2.5 rounded-2xl bg-gradient-to-r from-orange-50/80 to-emerald-50/80 border border-amber-200/70 text-[10px] text-stone-700 leading-relaxed flex items-start gap-2 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-[#546538] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-stone-900">Respuestas concisas y basadas en normas oficiales:</p>
                <p className="text-stone-600">
                  Tiempos de conservación de <span className="font-semibold text-[#546538]">FoodKeeper</span> y pautas de inocuidad y fechas de <span className="font-semibold text-[#FF5A1F]">ANMAT (Argentina)</span>.
                </p>
              </div>
            </div>

            {messages.map((m) => {
              const isNonna = m.sender === 'nonna';
              return (
                <div
                  key={m.id}
                  className={`flex gap-2 ${isNonna ? 'justify-start' : 'justify-end'}`}
                >
                  {isNonna && (
                    <div className="relative shrink-0 mt-0.5">
                      <div className="w-7 h-7 rounded-full overflow-hidden border border-[#FF5A1F] flex items-center justify-center bg-[#F1EBDB] shadow-2xs">
                        <img
                          src={NONNA_AVATAR_DATA_URI}
                          alt="Nonna"
                          className="w-full h-full object-cover select-none"
                        />
                      </div>
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center text-[8px] font-black border border-white">
                        ?
                      </span>
                    </div>
                  )}
                  <div
                    className={`max-w-[86%] p-3 rounded-2xl text-xs leading-relaxed ${
                      isNonna
                        ? 'bg-white border border-stone-200 text-stone-800 rounded-tl-xs shadow-2xs'
                        : 'bg-[#FF5A1F] text-white rounded-tr-xs font-medium shadow-xs'
                    }`}
                  >
                    {/* Source Badge on Nonna Responses */}
                    {isNonna && m.sourceTag && (
                      <div className="mb-1.5 flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-[#546538] bg-[#F0F4E8] px-2 py-0.5 rounded-md w-fit">
                        <ShieldCheck className="w-2.5 h-2.5" />
                        <span>Fuente: {m.sourceTag}</span>
                      </div>
                    )}

                    <p className="whitespace-pre-line">{m.text}</p>

                    {/* Quick action button inside bubble */}
                    {isNonna && m.quickAction && (
                      <button
                        type="button"
                        onClick={() => handleQuickAction(m.quickAction)}
                        className="mt-2.5 w-full py-1.5 px-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#FF5A1F] font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>{m.quickAction.label}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}

                    <span
                      className={`text-[9px] mt-1 block ${
                        isNonna ? 'text-stone-400' : 'text-orange-200'
                      }`}
                    >
                      {m.time}
                    </span>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-2 justify-start items-center">
                <div className="relative shrink-0">
                  <div className="w-7 h-7 rounded-full overflow-hidden border border-[#FF5A1F] flex items-center justify-center bg-[#F1EBDB] shadow-2xs">
                    <img
                      src={NONNA_AVATAR_DATA_URI}
                      alt="Nonna"
                      className="w-full h-full object-cover select-none"
                    />
                  </div>
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center text-[8px] font-black border border-white">
                    ?
                  </span>
                </div>
                <div className="bg-white border border-stone-200 px-3 py-2 rounded-2xl rounded-tl-xs shadow-2xs flex items-center gap-1.5">
                  <span className="text-[10px] text-stone-500 font-medium mr-1">La Nonna está pensando</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A1F] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A1F] animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A1F] animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Preguntas rápidas por categoría: Cocina fácil, Mal estado, ANMAT, Trucos */}
          <div className="p-2.5 bg-[#FAF6EF] border-t border-stone-100">
            {/* Category tabs */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1.5 mb-1">
              {QUESTION_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#FF5A1F] text-white shadow-xs'
                        : 'bg-stone-100/90 hover:bg-stone-200 text-stone-600'
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Questions for active category */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(
                QUESTION_CATEGORIES.find((c) => c.id === activeCategory)?.questions ||
                QUESTION_CATEGORIES[0].questions
              ).map((pq) => (
                <button
                  key={pq}
                  type="button"
                  onClick={() => handleAsk(pq)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white hover:bg-orange-50 border border-stone-200/90 hover:border-[#FF5A1F]/30 text-[11px] font-medium text-stone-700 hover:text-[#FF5A1F] transition-colors active:scale-95 cursor-pointer shadow-2xs"
                >
                  {pq}
                </button>
              ))}
            </div>
          </div>

          {/* Barra de input del chat */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(inputText);
            }}
            className="p-3 bg-white border-t border-stone-100 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Preguntale a la Nonna (ej. pollo crudo, fechas, arroz)..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] text-xs text-stone-900 placeholder:text-stone-400"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="w-9 h-9 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] disabled:opacity-40 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-2xs active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
