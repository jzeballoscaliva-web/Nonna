import React, { useState, useEffect } from 'react';
import { X, User, Bell, Heart, Check, Clock, Sparkles, AlertTriangle, Calendar, RotateCcw } from 'lucide-react';
import { NonnaLogo } from './NonnaLogo';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileName?: string;
  onSaveProfileName?: (name: string) => void;
  onTriggerTestConsumptionPush?: () => void;
  onTriggerTestExpiryPush?: () => void;
  expiryNotificationConfig?: {
    enabled: boolean;
    time: string;
    advanceDays: number;
  };
  consumptionNotificationConfig?: {
    enabled: boolean;
    time: string;
    frequency: string;
  };
  onSaveNotificationConfigs?: (configs: {
    expiry: { enabled: boolean; time: string; advanceDays: number };
    consumption: { enabled: boolean; time: string; frequency: string };
  }) => void;
  onResetFridge?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profileName = 'Familia',
  onSaveProfileName,
  onTriggerTestConsumptionPush,
  onTriggerTestExpiryPush,
  expiryNotificationConfig = { enabled: true, time: '10:30', advanceDays: 0 },
  consumptionNotificationConfig = { enabled: true, time: '20:30', frequency: 'Cena (20:30)' },
  onSaveNotificationConfigs,
  onResetFridge,
}) => {
  const [householdMembers, setHouseholdMembers] = useState(2);
  const [name, setName] = useState(profileName || 'Familia');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    if (profileName) {
      setName(profileName);
    }
    setShowResetConfirm(false);
  }, [profileName, isOpen]);
  
  // Expiry notification settings
  const [expiryEnabled, setExpiryEnabled] = useState(expiryNotificationConfig.enabled);
  const [expiryTime, setExpiryTime] = useState(expiryNotificationConfig.time);
  const [advanceDays, setAdvanceDays] = useState(expiryNotificationConfig.advanceDays);

  // Consumption check settings
  const [consumptionEnabled, setConsumptionEnabled] = useState(consumptionNotificationConfig.enabled);
  const [consumptionTime, setConsumptionTime] = useState(consumptionNotificationConfig.time);
  const [consumptionFrequency, setConsumptionFrequency] = useState(consumptionNotificationConfig.frequency);

  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    if (onSaveProfileName) {
      onSaveProfileName(name.trim() || 'Familia');
    }
    if (onSaveNotificationConfigs) {
      onSaveNotificationConfigs({
        expiry: { enabled: expiryEnabled, time: expiryTime, advanceDays },
        consumption: { enabled: consumptionEnabled, time: consumptionTime, frequency: consumptionFrequency },
      });
    }
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 700);
  };

  const handleTestExpiry = () => {
    if (onTriggerTestExpiryPush) {
      onTriggerTestExpiryPush();
      onClose();
    }
  };

  const handleTestConsumption = () => {
    if (onTriggerTestConsumptionPush) {
      onTriggerTestConsumptionPush();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200"
    >
      <div 
        tabIndex={-1}
        className="w-full max-w-sm bg-white rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-stone-100 max-h-[92vh] overflow-y-auto no-scrollbar focus:outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#FF5A1F]" />
            <h2 id="profile-modal-title" className="font-display text-lg font-bold text-stone-900">
              Mi cocina & Perfil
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

        {/* User Card */}
        <div className="flex items-center gap-3.5 py-4">
          <NonnaLogo size="md" />
          <div>
            <h3 className="font-bold text-sm text-stone-900">
              {name.trim() ? `Cocina de ${name.trim()}` : 'Cocina de la Familia'}
            </h3>
            <p className="text-xs text-stone-500">Plan Hogar Zero-Waste</p>
            <span className="inline-block mt-0.5 text-[10px] font-bold text-[#546538] bg-[#F0F4E8] px-2 py-0.5 rounded-full">
              Nivel: Guardián de la Heladera
            </span>
          </div>
        </div>

        {/* Settings Body */}
        <div className="space-y-4 py-1 text-xs">
          
          {/* Nombre de la persona o familia */}
          <div className="p-3 rounded-2xl bg-orange-50/70 border border-orange-200/80 space-y-1.5">
            <label className="block font-bold text-stone-700 uppercase tracking-wider text-[10px]">
              Nombre de la persona o familia
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                if (onSaveProfileName) {
                  onSaveProfileName(val);
                }
              }}
              placeholder="Ej. Familia González, Martina, Los Pérez..."
              maxLength={36}
              className="w-full px-3 py-2 text-xs font-semibold text-stone-900 bg-white border border-orange-200 rounded-xl shadow-2xs focus:border-[#FF5A1F] focus:ring-2 focus:ring-orange-100 focus:outline-none transition-all placeholder:text-stone-400 placeholder:font-normal"
            />
            <p className="text-[10px] text-stone-500 leading-snug">
              En tu heladera se leerá: <span className="font-bold text-[#FF5A1F]">"Heladera de {name.trim() || 'tu nombre'}"</span>
            </p>
          </div>

          {/* Household members */}
          <div>
            <label className="block font-bold text-stone-700 uppercase tracking-wider text-[10px] mb-1.5">
              Integrantes en el hogar
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setHouseholdMembers(num)}
                  className={`w-9 h-9 rounded-xl font-bold transition-all ${
                    householdMembers === num
                      ? 'bg-[#546538] text-white shadow-xs'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* NOTIFICATION 1: Alerta de Vencimiento de Alimentos */}
          <div className="pt-2 border-t border-stone-100">
            <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200/80 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span className="p-1.5 rounded-lg bg-rose-500 text-white shrink-0 mt-0.5 shadow-2xs">
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <span className="font-bold text-stone-900 block leading-tight">
                      Push: Alerta de Vencimientos
                    </span>
                    <span className="text-[10px] text-stone-500 block mt-0.5">
                      Te avisa cuando un alimento está por vencer para que lo cocines a tiempo.
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setExpiryEnabled(!expiryEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                    expiryEnabled ? 'bg-rose-500' : 'bg-stone-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      expiryEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {expiryEnabled && (
                <div className="pt-2 border-t border-rose-200/60 space-y-2.5 animate-in fade-in">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-stone-700 font-semibold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-stone-400" />
                      Hora del aviso matutino:
                    </span>
                    <input
                      type="time"
                      value={expiryTime}
                      onChange={(e) => setExpiryTime(e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-rose-300 bg-white font-mono font-bold text-stone-800 text-xs shadow-2xs focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-stone-700 font-semibold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-stone-400" />
                      Antelación de aviso:
                    </span>
                    <select
                      value={advanceDays}
                      onChange={(e) => setAdvanceDays(Number(e.target.value))}
                      className="px-2 py-1 rounded-lg border border-rose-300 bg-white text-stone-800 text-[11px] font-medium shadow-2xs focus:outline-none"
                    >
                      <option value={0}>Mismo día (vence hoy)</option>
                      <option value={1}>1 día antes</option>
                      <option value={2}>2 días antes</option>
                    </select>
                  </div>

                  {/* Interactive Button to Test Expiry Push */}
                  <button
                    type="button"
                    onClick={handleTestExpiry}
                    className="w-full py-2 px-3 rounded-xl bg-white hover:bg-rose-100/50 border border-rose-300 text-rose-600 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer active:scale-95"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Simular alerta de vencimiento ahora ⚠️</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* NOTIFICATION 2: Control de Consumo Diario: ¿Sacaste algo de la heladera hoy? */}
          <div>
            <div className="p-3.5 rounded-2xl bg-[#FFF8EE] border border-amber-200/80 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span className="p-1.5 rounded-lg bg-[#FF5A1F] text-white shrink-0 mt-0.5 shadow-2xs">
                    <Bell className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <span className="font-bold text-stone-900 block leading-tight">
                      Push: ¿Sacaste algo de la heladera?
                    </span>
                    <span className="text-[10px] text-stone-500 block mt-0.5">
                      Te pregunta qué consumiste hoy para mantener el inventario al día y registrar tus ahorros.
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setConsumptionEnabled(!consumptionEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                    consumptionEnabled ? 'bg-[#FF5A1F]' : 'bg-stone-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      consumptionEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {consumptionEnabled && (
                <div className="pt-2 border-t border-amber-200/60 space-y-2.5 animate-in fade-in">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-stone-700 font-semibold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-stone-400" />
                      Hora del recordatorio:
                    </span>
                    <input
                      type="time"
                      value={consumptionTime}
                      onChange={(e) => setConsumptionTime(e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-amber-300 bg-white font-mono font-bold text-stone-800 text-xs shadow-2xs focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-stone-700 font-semibold">Momento preferido:</span>
                    <select
                      value={consumptionFrequency}
                      onChange={(e) => setConsumptionFrequency(e.target.value)}
                      className="px-2 py-1 rounded-lg border border-amber-300 bg-white text-stone-800 text-[11px] font-medium shadow-2xs focus:outline-none"
                    >
                      <option value="Cena (20:30)">Después de cenar (20:30)</option>
                      <option value="Almuerzo (14:30)">Después del almuerzo (14:30)</option>
                      <option value="Noche tarde (22:00)">Antes de dormir (22:00)</option>
                    </select>
                  </div>

                  {/* Interactive Button to Test Consumption Push */}
                  <button
                    type="button"
                    onClick={handleTestConsumption}
                    className="w-full py-2 px-3 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 text-[#FF5A1F] font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer active:scale-95"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Simular recordatorio de consumo ahora 🍲</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Reset Fridge Action */}
          <div className="pt-2 border-t border-stone-100">
            <div className="p-3.5 rounded-2xl bg-rose-50/50 border border-rose-200/70 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 border border-rose-200 shadow-2xs">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-bold text-stone-900 block leading-tight text-xs">
                    Resetear heladera
                  </span>
                  <span className="text-[10px] text-stone-500 block mt-0.5 leading-snug">
                    Eliminá todos los productos que cargaste, como si la app estuviera recién descargada.
                  </span>
                </div>
              </div>

              {!showResetConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="w-full py-2 px-3 rounded-xl border border-rose-300 bg-white hover:bg-rose-50 text-rose-600 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-98 shadow-2xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Resetear y vaciar heladera</span>
                </button>
              ) : (
                <div className="p-3 bg-white rounded-xl border border-rose-300 space-y-2.5 animate-in fade-in duration-150 shadow-xs">
                  <div className="text-center">
                    <p className="text-xs font-bold text-stone-900">
                      ¿Eliminar todos los productos?
                    </p>
                    <p className="text-[10px] text-stone-500 mt-0.5">
                      Se borrarán todos los alimentos cargados, dejando la heladera limpia como si recién la descargaras.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (onResetFridge) {
                          onResetFridge();
                        }
                        setShowResetConfirm(false);
                        onClose();
                      }}
                      className="py-2 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-xs active:scale-95"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Sí, eliminar todo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowResetConfirm(false)}
                      className="py-2 px-2.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-1 text-stone-500 text-[11px] flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-current shrink-0" />
            <span>Nonna te cuida la heladera para que nunca tires comida.</span>
          </div>
        </div>

        {/* Save button */}
        <div className="pt-4">
          <button
            type="button"
            onClick={handleSave}
            className="w-full py-3 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-sm shadow-md shadow-orange-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4" />
                <span>¡Preferencias guardadas!</span>
              </>
            ) : (
              <span>Guardar configuración</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
