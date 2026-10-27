import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Bell,
  Heart,
  Check,
  Clock,
  Sparkles,
  AlertTriangle,
  Calendar,
  RotateCcw,
  ChevronRight,
  Users,
  KeyRound,
  Copy,
  Share2,
  QrCode,
  Link2,
  RefreshCw,
  CheckCircle2,
  Utensils,
  ShoppingCart,
  SlidersHorizontal,
  Lock,
  ShieldCheck,
  BookOpen,
  FileText,
} from 'lucide-react';
import QRCode from 'qrcode';
import { NonnaLogo } from './NonnaLogo';
import { UserPreferences } from '../types';
import { TERMS_AND_CONDITIONS_SECTIONS } from '../data/termsData';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileName?: string;
  onSaveProfileName?: (name: string) => void;
  familyCode?: string;
  onUpdateFamilyCode?: (code: string) => void;
  householdMembers?: number;
  onUpdateHouseholdMembers?: (count: number) => void;
  userPreferences?: UserPreferences;
  onOpenPreferences?: () => void;
  onSavePreferences?: (prefs: UserPreferences) => void;
  onOpenTutorial?: () => void;
  onOpenTerms?: () => void;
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
  familyCode: propFamilyCode,
  onUpdateFamilyCode,
  householdMembers: propHouseholdMembers = 2,
  onUpdateHouseholdMembers,
  userPreferences,
  onOpenPreferences,
  onSavePreferences,
  onOpenTutorial,
  onOpenTerms,
  onTriggerTestConsumptionPush,
  onTriggerTestExpiryPush,
  expiryNotificationConfig = { enabled: true, time: '10:30', advanceDays: 0 },
  consumptionNotificationConfig = { enabled: true, time: '20:30', frequency: 'Cena (20:30)' },
  onSaveNotificationConfigs,
  onResetFridge,
}) => {
  const [householdMembers, setHouseholdMembers] = useState(propHouseholdMembers);
  const [familyCode, setFamilyCode] = useState(() => {
    return propFamilyCode || 'NONNA-7429';
  });
  const [name, setName] = useState(profileName || 'Familia');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showTermsPreview, setShowTermsPreview] = useState(false);

  // Family code sharing state
  const [copiedCode, setCopiedCode] = useState(false);
  const [sharedFeedback, setSharedFeedback] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [joinSuccessMessage, setJoinSuccessMessage] = useState<string | null>(null);
  const [joinError, setJoinError] = useState('');

  useEffect(() => {
    if (profileName) {
      setName(profileName);
    }
    if (propFamilyCode) {
      setFamilyCode(propFamilyCode);
    }
    if (propHouseholdMembers) {
      setHouseholdMembers(propHouseholdMembers);
    }
    setShowResetConfirm(false);
  }, [profileName, propFamilyCode, propHouseholdMembers, isOpen]);

  // Generate QR code for sharing
  useEffect(() => {
    if (!familyCode) return;
    const origin = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
    const shareUrl = `${origin}?join_code=${encodeURIComponent(familyCode)}`;
    QRCode.toDataURL(shareUrl, {
      width: 220,
      margin: 1.5,
      color: {
        dark: '#292524',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('Error generating QR:', err));
  }, [familyCode]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(familyCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      // Fallback
    }
  };

  const handleShareCode = async () => {
    const origin = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
    const shareUrl = `${origin}?join_code=${encodeURIComponent(familyCode)}`;
    const shareTitle = `Heladera Familiar de ${name || 'Nonna'}`;
    const shareText = `¡Hola! Sumate a nuestra heladera familiar en Nonna 👵 para coordinar las compras y evitar desperdiciar comida.\n\n🔑 Nuestro código familiar: ${familyCode}\n\nO abrí directo este link:\n${shareUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setSharedFeedback(true);
        setTimeout(() => setSharedFeedback(false), 2000);
      } catch {
        // User cancelled or fallback
        try {
          await navigator.clipboard.writeText(shareText);
          setSharedFeedback(true);
          setTimeout(() => setSharedFeedback(false), 2000);
        } catch {
          // ignore
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        setSharedFeedback(true);
        setTimeout(() => setSharedFeedback(false), 2000);
      } catch {
        // ignore
      }
    }
  };

  const handleJoinFamily = () => {
    const cleaned = inputCode.trim().toUpperCase();
    if (!cleaned || cleaned.length < 3) {
      setJoinError('Ingresá un código válido (ej. NONNA-1234)');
      return;
    }
    setFamilyCode(cleaned);
    if (onUpdateFamilyCode) {
      onUpdateFamilyCode(cleaned);
    }
    setJoinSuccessMessage(`¡Vinculado con éxito a la cuenta familiar "${cleaned}"!`);
    setShowJoinInput(false);
    setInputCode('');
    setJoinError('');
    setTimeout(() => setJoinSuccessMessage(null), 3500);
  };

  const handleRegenerateCode = () => {
    const newCode = `NONNA-${Math.floor(1000 + Math.random() * 9000)}`;
    setFamilyCode(newCode);
    if (onUpdateFamilyCode) {
      onUpdateFamilyCode(newCode);
    }
  };
  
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
    if (onUpdateHouseholdMembers) {
      onUpdateHouseholdMembers(householdMembers);
    }
    if (onUpdateFamilyCode) {
      onUpdateFamilyCode(familyCode);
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

          {/* Guía interactiva de la aplicación */}
          {/* Preferencias alimentarias y de compras (Configurables) */}
          <div className="p-3.5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#FF5A1F] flex items-center justify-center text-xs shadow-2xs">
                  <Utensils className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-stone-900 leading-tight">
                    Preferencias de cocina
                  </h4>
                  <p className="text-[10px] text-stone-500">
                    Estilo, restricciones y hábitos de compra
                  </p>
                </div>
              </div>

              {onOpenPreferences && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPreferences();
                  }}
                  className="py-1.5 px-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs transition-all active:scale-95 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>Editar</span>
                </button>
              )}
            </div>

            {/* Resumen de preferencias activas */}
            {userPreferences && (
              <div className="space-y-2 pt-1 text-[11px]">
                <div className="flex flex-wrap gap-1.5">
                  {userPreferences.foodPreference && (
                    <span className="px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-200 text-[#C2410C] font-bold flex items-center gap-1">
                      <span>🍽️</span>
                      <span>{userPreferences.foodPreference}</span>
                    </span>
                  )}
                  {userPreferences.restrictions?.filter((r) => r !== 'Ninguna').map((r) => (
                    <span
                      key={r}
                      className="px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-[10px] font-semibold"
                    >
                      {r}
                    </span>
                  ))}
                  {userPreferences.specialDiets?.filter((d) => d !== 'Ninguna').map((d) => (
                    <span
                      key={d}
                      className="px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-semibold"
                    >
                      {d}
                    </span>
                  ))}
                </div>

                {/* Resumen de hábitos de compra */}
                <div className="p-2 rounded-xl bg-stone-50 border border-stone-200/80 flex items-center justify-between text-[10px] text-stone-600">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <ShoppingCart className="w-3.5 h-3.5 text-[#546538] shrink-0" />
                    <span className="truncate">Súper: {userPreferences.shoppingFrequency || '1 vez por semana'}</span>
                    {userPreferences.shoppingDay && (
                      <span className="font-bold text-stone-800 shrink-0">({userPreferences.shoppingDay})</span>
                    )}
                  </div>
                  <span className="font-bold text-[#FF5A1F] shrink-0 ml-1">
                    {userPreferences.habitualShopping?.length || 0} categorías
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Términos y Condiciones & Programa opcional de datos anónimos (Punto 7) */}
          <div className="p-3.5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#FF5A1F] flex items-center justify-center text-xs shadow-2xs shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-stone-900 leading-tight">
                    Términos y Condiciones
                  </h4>
                  <p className="text-[10px] text-stone-500">
                    Ley 25.326 · Datos personales y programa opcional
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (onOpenTerms) {
                    onClose();
                    onOpenTerms();
                  } else {
                    setShowTermsPreview((prev) => !prev);
                  }
                }}
                className="py-1.5 px-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-[11px] transition-colors cursor-pointer shrink-0"
              >
                {showTermsPreview ? 'Ocultar' : 'Leer'}
              </button>
            </div>

            {showTermsPreview && (
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 max-h-56 overflow-y-auto space-y-3 text-[11px] text-stone-700 leading-relaxed">
                {TERMS_AND_CONDITIONS_SECTIONS.map((sec) => (
                  <div key={sec.number} className="space-y-1">
                    <p className="font-bold text-stone-900">{sec.title}</p>
                    {sec.paragraphs?.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                    {sec.bullets && (
                      <ul className="space-y-0.5 pl-1">
                        {sec.bullets.map((b, idx) => (
                          <li key={idx}>• {b}</li>
                        ))}
                      </ul>
                    )}
                    {sec.subsection && (
                      <div className="p-2 rounded-lg bg-orange-50/70 border border-orange-200/80 space-y-1 mt-1">
                        <p className="font-bold text-[#C2410C]">{sec.subsection.title}</p>
                        <ul className="space-y-0.5 pl-1">
                          {sec.subsection.bullets.map((sb, idx) => (
                            <li key={idx}>• {sb}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Programa opcional Punto 7: "¿Querés ayudar a que NONA sea gratis?" */}
            <div className="p-2.5 rounded-xl bg-orange-50/60 border border-orange-200/80 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[11px] text-stone-900">
                  Programa opcional "¿Querés ayudar a que NONA sea gratis?"
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider bg-white text-[#546538] border border-stone-200 px-1.5 py-0.5 rounded-full shrink-0">
                  Voluntario
                </span>
              </div>
              <p className="text-[10px] text-stone-600 leading-snug">
                Datos agregados y anonimizados sin tu nombre ni datos que te identifiquen. Podés otorgar o revocar tu consentimiento cuando quieras desde acá (Punto 7).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    if (onSavePreferences && userPreferences) {
                      onSavePreferences({
                        ...userPreferences,
                        dataSharingConsent: true,
                      });
                    }
                  }}
                  className={`p-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    userPreferences?.dataSharingConsent === true
                      ? 'bg-[#FF5A1F] text-white border-2 border-[#FF5A1F] shadow-xs'
                      : 'bg-white hover:bg-orange-50 text-stone-700 border-2 border-stone-200'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span className="leading-tight">Sí, acepto</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (onSavePreferences && userPreferences) {
                      onSavePreferences({
                        ...userPreferences,
                        dataSharingConsent: false,
                      });
                    }
                  }}
                  className={`p-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    userPreferences?.dataSharingConsent === false
                      ? 'bg-stone-800 text-white border-2 border-stone-800 shadow-xs'
                      : 'bg-white hover:bg-stone-100 text-stone-700 border-2 border-stone-200'
                  }`}
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span className="leading-tight">No, gracias</span>
                </button>
              </div>
            </div>

            {/* Botón para ver mini tutorial de cómo usar la app */}
            {onOpenTutorial && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTutorial();
                }}
                className="w-full py-2 px-3 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-700 font-bold text-[11px] flex items-center justify-center gap-2 transition-colors cursor-pointer mt-1"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#FF5A1F]" />
                <span>Ver mini tutorial de cómo usar la app</span>
              </button>
            )}
          </div>

          {/* Household members & Family Sharing Code */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#FAF8F5] to-[#F5F0E8] border border-amber-200/80 space-y-3.5 shadow-2xs">
            
            {/* Header de integrantes con selector numérico */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-bold text-stone-800 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#546538]" />
                  <span>Integrantes en el hogar</span>
                </label>
                <span className="text-[10px] font-bold text-[#546538] bg-[#F0F4E8] px-2 py-0.5 rounded-full">
                  {householdMembers} {householdMembers === 1 ? 'persona' : 'personas'}
                </span>
              </div>
              
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setHouseholdMembers(num);
                      if (onUpdateHouseholdMembers) onUpdateHouseholdMembers(num);
                    }}
                    className={`py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                      householdMembers === num
                        ? 'bg-[#546538] text-white shadow-xs scale-102 ring-2 ring-[#546538]/30'
                        : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200/80'
                    }`}
                  >
                    {num === 5 ? '5+' : num}
                  </button>
                ))}
              </div>
            </div>

            {/* Tarjeta de Código de Cuenta Familiar */}
            <div className="p-3 rounded-xl bg-white border border-amber-200 shadow-2xs space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#FF5A1F]" />
                    <span className="font-bold text-stone-900 text-xs">Código familiar para compartir</span>
                  </div>
                  <p className="text-[10px] text-stone-500 mt-0.5 leading-snug">
                    Compartilo con tu familia para que todos tengan la misma cuenta y heladera sincronizada.
                  </p>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Misma cuenta
                </span>
              </div>

              {/* Banner de feedback si se unió a otra cuenta */}
              {joinSuccessMessage && (
                <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold flex items-center gap-1.5 animate-in fade-in duration-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{joinSuccessMessage}</span>
                </div>
              )}

              {/* Display del Código con botones de acción */}
              <div className="flex items-center gap-2 bg-[#FFF8F3] border border-[#FF5A1F]/30 p-2 rounded-xl">
                <div className="flex-1 min-w-0 pl-1">
                  <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block">
                    Código de tu familia:
                  </span>
                  <span className="font-mono font-black text-sm sm:text-base text-[#FF5A1F] tracking-widest select-all">
                    {familyCode}
                  </span>
                </div>

                {/* Botón Copiar */}
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-[#FF5A1F]/30 hover:bg-orange-50 text-stone-700 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95 shrink-0"
                  title="Copiar código al portapapeles"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-[11px] text-emerald-700 font-bold">¡Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-stone-600" />
                      <span className="text-[11px]">Copiar</span>
                    </>
                  )}
                </button>

                {/* Botón Compartir */}
                <button
                  type="button"
                  onClick={handleShareCode}
                  className="px-2.5 py-1.5 rounded-lg bg-[#FF5A1F] hover:bg-[#E44811] text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95 shrink-0"
                  title="Compartir por WhatsApp o enlace"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="text-[11px]">{sharedFeedback ? '¡Listo!' : 'Compartir'}</span>
                </button>
              </div>

              {/* Acciones secundarias: Código QR & Unirse a otro código */}
              <div className="flex items-center justify-between pt-1 border-t border-stone-100 text-[11px]">
                <button
                  type="button"
                  onClick={() => setShowQR(!showQR)}
                  className="text-[#FF5A1F] hover:text-[#E44811] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>{showQR ? 'Ocultar QR' : 'Escanear QR'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowJoinInput(!showJoinInput);
                    setJoinError('');
                  }}
                  className="text-[#546538] hover:text-[#3E4B28] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>{showJoinInput ? 'Cerrar' : 'Unirse con código'}</span>
                </button>
              </div>

              {/* Vista expandible de Código QR para escanear en persona */}
              {showQR && (
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-center space-y-2 animate-in fade-in duration-200">
                  <p className="text-[10px] text-stone-600 font-medium">
                    Escaneá con la cámara de otro celular para abrir directo la misma heladera:
                  </p>
                  <div className="flex justify-center py-1">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={`QR para cuenta familiar ${familyCode}`}
                        className="w-36 h-36 rounded-xl shadow-xs border border-stone-200 bg-white p-1.5"
                      />
                    ) : (
                      <div className="w-36 h-36 bg-white rounded-xl flex items-center justify-center text-xs text-stone-400">
                        Generando QR...
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] text-stone-500 font-mono">
                    Código: <span className="font-bold text-[#FF5A1F]">{familyCode}</span>
                  </p>
                </div>
              )}

              {/* Vista expandible para unirse con el código de otro familiar */}
              {showJoinInput && (
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2 animate-in fade-in duration-200">
                  <label className="block text-[10px] font-bold text-stone-700 uppercase tracking-wider">
                    Ingresar código de tu familiar
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={inputCode}
                      onChange={(e) => {
                        setInputCode(e.target.value.toUpperCase());
                        setJoinError('');
                      }}
                      placeholder="Ej. NONNA-8492"
                      maxLength={18}
                      className="flex-1 px-2.5 py-1.5 text-xs font-mono font-bold bg-white border border-stone-300 rounded-lg focus:border-[#FF5A1F] focus:outline-none uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleJoinFamily}
                      className="px-3 py-1.5 rounded-lg bg-[#546538] hover:bg-[#3E4B28] text-white font-bold text-xs cursor-pointer active:scale-95 shadow-2xs"
                    >
                      Unirme
                    </button>
                  </div>
                  {joinError && (
                    <p className="text-[10px] font-bold text-rose-600">{joinError}</p>
                  )}
                  <p className="text-[10px] text-stone-500 leading-snug">
                    Al ingresar el código, se vinculará tu dispositivo a la cuenta de tu familia para compartir los mismos productos.
                  </p>
                </div>
              )}

              {/* Botón sutil para regenerar nuevo código si lo requiere */}
              <div className="flex justify-end pt-0.5">
                <button
                  type="button"
                  onClick={handleRegenerateCode}
                  className="text-[10px] text-stone-400 hover:text-stone-600 flex items-center gap-1 cursor-pointer transition-colors"
                  title="Generar un nuevo código familiar aleatorio"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>Nuevo código aleatorio</span>
                </button>
              </div>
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
