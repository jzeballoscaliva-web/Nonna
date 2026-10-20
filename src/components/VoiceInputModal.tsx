import React, { useState, useEffect } from 'react';
import { FoodItem } from '../types';
import { getDateAfterDays, getTodayDateString } from '../utils/expiry';
import { Mic, MicOff, X, Sparkles, Check, Volume2, ArrowRight } from 'lucide-react';

interface VoiceInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMultiple: (items: Omit<FoodItem, 'id' | 'addedAt'>[]) => void;
}

interface ParsedDetectedItem {
  name: string;
  category: FoodItem['category'];
  quantity: string;
  expiryDays: number;
  emoji: string;
  shelf: FoodItem['shelf'];
}

const VOICE_EXAMPLES = [
  'Tengo dos tomates y una leche',
  'Compré medio kilo de pollo y una ricotta',
  'Sobró una porción de fideos y tengo tres huevos',
  'Un atado de espinaca y queso cremoso',
];

export const VoiceInputModal: React.FC<VoiceInputModalProps> = ({
  isOpen,
  onClose,
  onAddMultiple,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [detectedItems, setDetectedItems] = useState<ParsedDetectedItem[]>([]);
  const [hasFinished, setHasFinished] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsRecording(false);
      setTranscript('');
      setDetectedItems([]);
      setHasFinished(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Parser helper from spoken text into food items
  const parseSpokenText = (text: string): ParsedDetectedItem[] => {
    const lower = text.toLowerCase();
    const items: ParsedDetectedItem[] = [];

    if (lower.includes('tomate')) {
      const match = lower.match(/(\d+|dos|tres|cuatro|un|una)\s*tomate/);
      const qty = match ? (match[1] === 'dos' ? '2 un' : match[1] === 'tres' ? '3 un' : match[1] === 'cuatro' ? '4 un' : `${match[1]} un`) : '2 un';
      items.push({
        name: 'Tomates frescos',
        category: 'verduras',
        quantity: qty,
        expiryDays: 3,
        emoji: '🍅',
        shelf: 'crisper',
      });
    }

    if (lower.includes('leche')) {
      items.push({
        name: 'Leche fresca',
        category: 'lacteos',
        quantity: '1 litro',
        expiryDays: 5,
        emoji: '🥛',
        shelf: 'door',
      });
    }

    if (lower.includes('pollo')) {
      items.push({
        name: 'Pechuga de pollo',
        category: 'carnes',
        quantity: '500 g',
        expiryDays: 2,
        emoji: '🍗',
        shelf: 'middle',
      });
    }

    if (lower.includes('carne')) {
      items.push({
        name: 'Carne picada / bistec',
        category: 'carnes',
        quantity: '500 g',
        expiryDays: 2,
        emoji: '🥩',
        shelf: 'middle',
      });
    }

    if (lower.includes('ricotta') || lower.includes('ricota')) {
      items.push({
        name: 'Ricotta fresca',
        category: 'lacteos',
        quantity: '300 g',
        expiryDays: 1,
        emoji: '🧀',
        shelf: 'top',
      });
    }

    if (lower.includes('fideo') || lower.includes('sobra') || lower.includes('arroz')) {
      items.push({
        name: 'Sobras de comida casera',
        category: 'sobras',
        quantity: '1 porción',
        expiryDays: 3,
        emoji: '🍲',
        shelf: 'top',
      });
    }

    if (lower.includes('huevo')) {
      const match = lower.match(/(\d+|dos|tres|cuatro|seis)\s*huevo/);
      const qty = match ? (match[1] === 'dos' ? '2 un' : match[1] === 'tres' ? '3 un' : match[1] === 'seis' ? '6 un' : `${match[1]} un`) : '4 un';
      items.push({
        name: 'Huevos de campo',
        category: 'lacteos',
        quantity: qty,
        expiryDays: 12,
        emoji: '🥚',
        shelf: 'door',
      });
    }

    if (lower.includes('espinaca') || lower.includes('acelga')) {
      items.push({
        name: 'Espinacas frescas',
        category: 'verduras',
        quantity: '1 atado',
        expiryDays: 2,
        emoji: '🥬',
        shelf: 'crisper',
      });
    }

    if (lower.includes('queso')) {
      items.push({
        name: 'Queso cremoso',
        category: 'lacteos',
        quantity: '350 g',
        expiryDays: 4,
        emoji: '🧀',
        shelf: 'top',
      });
    }

    // Default fallback if no match
    if (items.length === 0) {
      items.push({
        name: text.trim().slice(0, 30) || 'Alimento variado',
        category: 'otros',
        quantity: '1 un',
        expiryDays: 3,
        emoji: '🥑',
        shelf: 'top',
      });
    }

    return items;
  };

  const simulateSpeech = (sampleText: string) => {
    setIsRecording(true);
    setTranscript('');
    setDetectedItems([]);
    setHasFinished(false);

    let currentStr = '';
    const words = sampleText.split(' ');
    let wordIndex = 0;

    const interval = setInterval(() => {
      if (wordIndex < words.length) {
        currentStr += (wordIndex === 0 ? '' : ' ') + words[wordIndex];
        setTranscript(currentStr);
        wordIndex++;
      } else {
        clearInterval(interval);
        setIsRecording(false);
        const parsed = parseSpokenText(sampleText);
        setDetectedItems(parsed);
        setHasFinished(true);
      }
    }, 320);
  };

  const handleStartRealOrSimulated = () => {
    // If Web Speech API is present, attempt it; otherwise simulate realistic phrase
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = 'es-AR';
        recognition.interimResults = true;
        recognition.continuous = false;

        setIsRecording(true);
        setTranscript('Escuchando a la Nonna... hablá ahora');

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
          const current = event.resultIndex;
          const text = event.results[current][0].transcript;
          setTranscript(text);
          if (event.results[current].isFinal) {
            setIsRecording(false);
            const parsed = parseSpokenText(text);
            setDetectedItems(parsed);
            setHasFinished(true);
          }
        };

        recognition.onerror = () => {
          // Fallback to simulation smoothly
          simulateSpeech(VOICE_EXAMPLES[0]);
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognition.start();
        return;
      } catch {
        // Fallback
      }
    }

    // Fallback simulation
    simulateSpeech(VOICE_EXAMPLES[0]);
  };

  const handleConfirmAll = () => {
    const formatted = detectedItems.map((item) => ({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      expiryDate: item.expiryDays === 0 ? getTodayDateString() : getDateAfterDays(item.expiryDays),
      shelf: item.shelf,
      iconName: item.category === 'verduras' ? 'spinach' : item.category === 'lacteos' ? 'cheese' : item.category === 'carnes' ? 'meat' : 'bowl',
      emoji: item.emoji,
      colorAccent: item.category === 'verduras' ? '#16A34A' : item.category === 'lacteos' ? '#F59E0B' : '#E11D48',
      notes: 'Cargado por voz',
    }));

    onAddMultiple(formatted);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200"
    >
      <div 
        tabIndex={-1}
        className="w-full max-w-md bg-white rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-stone-100 max-h-[92vh] overflow-y-auto no-scrollbar focus:outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF5A1F]">
              Carga Inteligente por Voz
            </span>
            <h2 id="voice-modal-title" className="font-display text-xl font-bold text-stone-900">
              Contale a la Nonna qué tenés
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Central Recording Animation */}
        <div className="flex flex-col items-center py-6">
          <div className="relative mb-4">
            {/* Radar wave rings when recording */}
            {isRecording && (
              <>
                <div className="absolute inset-0 rounded-full bg-[#FF5A1F]/20 animate-ping" />
                <div className="absolute -inset-4 rounded-full border border-[#FF5A1F]/30 animate-pulse" />
              </>
            )}

            <button
              type="button"
              onClick={isRecording ? () => setIsRecording(false) : handleStartRealOrSimulated}
              className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 ${
                isRecording
                  ? 'bg-rose-500 scale-105 shadow-rose-500/30'
                  : 'bg-[#FF5A1F] hover:bg-[#E44811] shadow-[#FF5A1F]/30 active:scale-95'
              }`}
            >
              {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>
          </div>

          {/* Sound wave audio visualizer */}
          <div className="flex items-center gap-1.5 h-8 mb-2">
            {[40, 75, 95, 60, 85, 100, 70, 50, 80, 45, 90, 65].map((h, i) => (
              <span
                key={i}
                className={`w-1 rounded-full transition-all duration-150 ${
                  isRecording ? 'bg-[#FF5A1F]' : 'bg-stone-200'
                }`}
                style={{
                  height: isRecording ? `${Math.max(8, (h * Math.sin((i + Date.now() / 150) * 0.8)) % 28 + 6)}px` : '6px',
                }}
              />
            ))}
          </div>

          <p className="text-xs font-semibold text-stone-500">
            {isRecording ? 'Escuchando tu voz...' : 'Tocá el micrófono para hablar o probá un ejemplo'}
          </p>
        </div>

        {/* Transcript Box */}
        {transcript && (
          <div className="bg-[#FAF6EF] border border-[#F3ECE1] rounded-2xl p-4 mb-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#546538] mb-1">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Transcripción detectada:</span>
            </div>
            <p className="text-sm italic font-medium text-stone-800">
              "{transcript}"
            </p>
          </div>
        )}

        {/* Parsed Items Preview */}
        {detectedItems.length > 0 && (
          <div className="space-y-2 mb-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                Alimentos identificados ({detectedItems.length}):
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <Check className="w-3 h-3" /> Listos para agregar
              </span>
            </div>

            <div className="space-y-2">
              {detectedItems.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-xl bg-white border border-stone-200 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{item.emoji}</span>
                    <div>
                      <h4 className="text-sm font-bold text-stone-900">{item.name}</h4>
                      <p className="text-xs text-stone-500">
                        {item.quantity} · {item.category}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      Vence en {item.expiryDays}d
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleConfirmAll}
              className="w-full mt-3 py-3 rounded-xl bg-[#546538] hover:bg-[#3E4B28] text-white font-bold text-sm shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Guardar los {detectedItems.length} alimentos</span>
            </button>
          </div>
        )}

        {/* Preset voice simulation chips */}
        {!isRecording && !hasFinished && (
          <div className="border-t border-stone-100 pt-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-500 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#FF5A1F]" />
              <span>O probá estas frases de ejemplo:</span>
            </div>
            <div className="space-y-1.5">
              {VOICE_EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => simulateSpeech(ex)}
                  className="w-full text-left px-3 py-2 rounded-xl bg-[#FAF6EF] hover:bg-[#FFF0EB] border border-stone-200/60 text-xs font-medium text-stone-800 flex items-center justify-between group transition-colors"
                >
                  <span>"{ex}"</span>
                  <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#FF5A1F] transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
