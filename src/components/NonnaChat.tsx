import React, { useState, useRef, useEffect } from 'react';
import { FoodItem } from '../types';
import { NONNA_KNOWLEDGE_BASE } from '../data/mockData';
import { getExpiryInfo } from '../utils/expiry';
import { X, Send, Sparkles } from 'lucide-react';

interface NonnaChatProps {
  items: FoodItem[];
  isOpenExternal?: boolean;
  onOpenExternal?: () => void;
  onCloseExternal?: () => void;
  onOpenRecipes?: () => void;
}

interface Message {
  id: string;
  sender: 'user' | 'nonna';
  text: string;
  time: string;
}

const PRESET_QUESTIONS = [
  '¿Qué cocino hoy con lo que vence?',
  '¿Cómo revivo las hojas de lechuga?',
  '¿Qué hago con el arroz de ayer?',
  '¿Se puede congelar el queso cremoso?',
];

export const NonnaChat: React.FC<NonnaChatProps> = ({
  items,
  isOpenExternal,
  onOpenExternal,
  onCloseExternal,
  onOpenRecipes: _onOpenRecipes,
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = isOpenExternal !== undefined ? isOpenExternal : internalIsOpen;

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
      text: '¡Ciao bambina/o! Soy la Nonna. Preguntame lo que quieras para no tirar comida: cómo guardar verduras, ideas con sobras o si algo todavía sirve. ¡Acá no se tira nada!',
      time: 'Ahora',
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

  const handleAsk = (query: string) => {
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

    setTimeout(() => {
      let responseText = '';
      const lower = query.toLowerCase();

      // Check context with fridge items
      if (lower.includes('vence') || lower.includes('vencen') || lower.includes('hoy') || lower.includes('que cocino')) {
        const expiring = items.filter((item) => {
          const info = getExpiryInfo(item.expiryDate);
          return info.status === 'danger' || info.status === 'warning';
        });

        if (expiring.length > 0) {
          const names = expiring.map((i) => i.name.toLowerCase()).join(', ');
          responseText = `¡Tesoro! Tenés en peligro: ${names}. Hacé esto: salteá todo a fuego fuerte con un diente de ajo, un chorrito de aceite y armate una tortilla rápida o una salsa para pastas. ¡En 10 minutos tenés almuerzo de reyes!`;
        } else {
          responseText = `¡Che bella notizia! No tenés nada a punto de vencer hoy en la heladera. Podés cocinar tranquilo con tus verduras o pastas. Si querés una idea rápida, decime qué ingrediente tenés a mano.`;
        }
      } else {
        const match = NONNA_KNOWLEDGE_BASE.find((entry) =>
          entry.keywords.some((k) => lower.includes(k))
        );

        if (match) {
          responseText = match.response;
        } else {
          responseText = `¡Ah, qué linda pregunta! Como siempre decía mi mamá en Nápoles: el secreto de una buena cocina es no apurarse, usar un buen chorro de aceite de oliva, y si tenés dudas con un alimento, miralo y olelo. Si está dudoso o huele agrio, al tacho. Pero la mayoría de las veces un salteado con ajo y fuego fuerte hace milagros.`;
        }
      }

      const nonnaMsg: Message = {
        id: `n-${Date.now()}`,
        sender: 'nonna',
        text: responseText,
        time: 'Ahora',
      };

      setMessages((prev) => [...prev, nonnaMsg]);
      setIsTyping(false);
    }, 800);
  };

  return (
    <>
      {/* Bot de la Nonna: Solo la cara de una abuelita con un signo de pregunta. 
          Tanto cuando no se usa, como cuando se hace tap permanece siempre como solo la cara de la abuelita con el signo de pregunta. */}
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
        {/* Cara de la abuelita */}
        <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#FF5A1F] flex items-center justify-center bg-[#F1EBDB] shadow-inner">
          <img
            src="/src/assets/images/regenerated_image_1792495523925.png"
            alt="Cara de la abuelita"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110 select-none pointer-events-none"
            draggable={false}
          />
        </div>

        {/* Signo de pregunta permanente */}
        <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center text-xs font-black shadow-md border-2 border-white ring-1 ring-orange-300 pointer-events-none select-none">
          ?
        </span>
      </button>

      {/* Backdrop en pantallas móviles cuando el chat está abierto */}
      {isOpen && (
        <div
          onClick={handleClose}
          className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[2px] transition-opacity animate-in fade-in duration-200"
          aria-hidden="true"
        />
      )}

      {/* Ventana de diálogo del chat de la Nonna */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="nonna-chat-title"
          className="fixed bottom-20 lg:bottom-24 right-3 left-3 sm:left-auto sm:right-6 sm:w-96 z-50 flex flex-col bg-white rounded-[26px] shadow-2xl border border-stone-200 overflow-hidden h-[510px] max-h-[calc(100vh-140px)] animate-in fade-in zoom-in-95 duration-200"
        >
          {/* Header del chat con la cara de la abuelita y el signo de pregunta */}
          <div className="bg-[#FAF6EF] p-3.5 border-b border-[#F3ECE1] flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Cara de la abuelita con signo de pregunta */}
              <div className="relative shrink-0">
                <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#FF5A1F] shadow-xs bg-[#F1EBDB] flex items-center justify-center">
                  <img
                    src="/src/assets/images/regenerated_image_1792495523925.png"
                    alt="Cara de la abuelita Nonna"
                    className="w-full h-full object-cover select-none"
                  />
                </div>
                {/* Signo de pregunta en el avatar de la abuelita */}
                <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center text-[10px] font-black border-2 border-white shadow-xs">
                  ?
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5 leading-none">
                  <h3 id="nonna-chat-title" className="font-display font-bold text-base text-stone-900 leading-tight">
                    Nonna
                  </h3>
                  <span className="text-[10px] bg-orange-100 text-[#FF5A1F] font-bold px-1.5 py-0.5 rounded-full">
                    En línea
                  </span>
                </div>
                <span className="text-[11px] text-[#546538] font-medium block mt-0.5">
                  Preguntale a la abuelita de la cocina
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar chat de la Nonna"
              className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Area de Mensajes */}
          <div className="flex-1 p-3.5 overflow-y-auto no-scrollbar space-y-3 bg-[#FCFBF9]">
            {/* Tarjeta de bienvenida con la cara de la abuelita y signo de pregunta */}
            <div className="p-3 rounded-2xl bg-gradient-to-r from-orange-50 via-[#FAF6EF] to-amber-50 border border-orange-200/70 shadow-2xs flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#FF5A1F] bg-[#F1EBDB] shadow-xs flex items-center justify-center">
                  <img
                    src="/src/assets/images/regenerated_image_1792495523925.png"
                    alt="La Nonna"
                    className="w-full h-full object-cover select-none"
                  />
                </div>
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center text-[9px] font-black border border-white">
                  ?
                </span>
              </div>
              <div className="text-[11px] text-stone-700 leading-snug">
                <p className="font-bold text-stone-900">¡Preguntale a la Nonna!</p>
                <p className="text-stone-600 mt-0.5">Te ayudo a salvar comida, recetas fáciles y trucos para no tirar nada.</p>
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
                          src="/src/assets/images/regenerated_image_1792495523925.png"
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
                    className={`max-w-[82%] p-3 rounded-2xl text-xs leading-relaxed ${
                      isNonna
                        ? 'bg-white border border-stone-200 text-stone-800 rounded-tl-xs shadow-2xs'
                        : 'bg-[#FF5A1F] text-white rounded-tr-xs font-medium shadow-xs'
                    }`}
                  >
                    <p>{m.text}</p>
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
                      src="/src/assets/images/regenerated_image_1792495523925.png"
                      alt="Nonna"
                      className="w-full h-full object-cover select-none"
                    />
                  </div>
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#FF5A1F] text-white flex items-center justify-center text-[8px] font-black border border-white">
                    ?
                  </span>
                </div>
                <div className="bg-white border border-stone-200 px-3 py-2 rounded-2xl rounded-tl-xs shadow-2xs flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Preguntas rápidas */}
          <div className="p-2.5 bg-[#FAF6EF] border-t border-stone-100">
            <div className="flex items-center gap-1 text-[10px] font-bold text-stone-500 mb-1.5 px-1">
              <Sparkles className="w-3 h-3 text-[#FF5A1F]" />
              <span>Preguntas sugeridas:</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {PRESET_QUESTIONS.map((pq) => (
                <button
                  key={pq}
                  type="button"
                  onClick={() => handleAsk(pq)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white hover:bg-stone-50 border border-stone-200/80 text-[11px] font-medium text-stone-700 transition-colors active:scale-95 cursor-pointer"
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
              placeholder="Hacé tu pregunta a la abuelita..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] text-xs text-stone-900"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="w-9 h-9 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] disabled:opacity-40 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
