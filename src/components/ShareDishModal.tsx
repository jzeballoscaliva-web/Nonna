import React, { useState, useRef } from 'react';
import {
  X,
  Camera,
  Share2,
  Copy,
  Check,
  Download,
  Sparkles,
  MessageCircle,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import { Recipe, FoodItem } from '../types';
import { NonnaLogo } from './NonnaLogo';

interface ShareDishModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipe: Recipe | null;
  items?: FoodItem[];
  showToast?: (msg: string) => void;
}

export const ShareDishModal: React.FC<ShareDishModalProps> = ({
  isOpen,
  onClose,
  recipe,
  items = [],
  showToast,
}) => {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen || !recipe) return null;

  // Find which ingredients from this recipe were in the fridge
  const savedIngredients = recipe.ingredients
    .filter((ing) =>
      items.some((item) =>
        item.name.toLowerCase().includes(ing.name.toLowerCase()) ||
        ing.name.toLowerCase().includes(item.name.toLowerCase())
      )
    )
    .map((ing) => ing.name);

  const ingredientsSummary =
    savedIngredients.length > 0
      ? savedIngredients.join(', ')
      : recipe.ingredients.map((i) => i.name).slice(0, 3).join(', ');

  const currentPhoto = photoUrl || recipe.imageUrl;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoUrl(reader.result as string);
        if (showToast) showToast('¡Foto cargada con éxito!');
      };
      reader.readAsDataURL(file);
    }
  };

  const shareText = `¡Mirá el platazo que cociné hoy con la Nonna! 🍳👵✨

🍲 *${recipe.title}*
"${recipe.subtitle}"

Ingredientes salvados de la heladera:
✅ ${ingredientsSummary}

Consejo de la Nonna: "${recipe.nonnaSecret}"

Aprovechá todo y no tires comida vos tampoco. Probá Nonna acá:
${typeof window !== 'undefined' ? window.location.origin : ''}`;

  const handleShareWhatsApp = () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, '_blank');
    if (showToast) showToast('Abriendo WhatsApp...');
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2200);
      if (showToast) showToast('¡Mensaje copiado para compartir!');
    } catch {
      // ignore
    }
  };

  // Generate canvas with styled social card
  const generateCanvasImage = async (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1350; // Instagram story / vertical aspect ratio
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(null);

      // Background warm gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bgGrad.addColorStop(0, '#FFFBF5');
      bgGrad.addColorStop(1, '#F7EFE2');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Top Header Card
      ctx.fillStyle = '#FF5A1F';
      ctx.beginPath();
      ctx.roundRect(50, 40, canvas.width - 100, 110, 24);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Nonna · Cocina Zero-Waste 👵✨', 90, 110);

      // Load main photo
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        // Draw photo with rounded rect
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(50, 180, canvas.width - 100, 800, 32);
        ctx.clip();

        // Object cover fit
        const scale = Math.max((canvas.width - 100) / img.width, 800 / img.height);
        const x = 50 + ((canvas.width - 100) - img.width * scale) / 2;
        const y = 180 + (800 - img.height * scale) / 2;
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

        // Bottom dark gradient overlay inside photo
        const grad = ctx.createLinearGradient(0, 750, 0, 980);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.85)');
        ctx.fillStyle = grad;
        ctx.fillRect(50, 750, canvas.width - 100, 230);

        ctx.restore();

        // Recipe Title on photo
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 52px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(recipe.title, 90, 930);

        // Subtitle / stats card below photo
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(50, 1010, canvas.width - 100, 280, 28);
        ctx.fill();

        ctx.strokeStyle = '#EFE7D8';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#546538';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText(`Ingredientes salvados de la heladera:`, 90, 1080);

        ctx.fillStyle = '#292524';
        ctx.font = 'normal 32px sans-serif';
        ctx.fillText(`• ${ingredientsSummary.slice(0, 50)}`, 90, 1140);

        ctx.fillStyle = '#FF5A1F';
        ctx.font = 'bold 30px sans-serif';
        ctx.fillText(`#AprovechaTodo #NonnaZeroWaste #CocinaCasera`, 90, 1220);

        canvas.toBlob((blob) => resolve(blob), 'image/png');
      };

      img.onerror = () => resolve(null);
      img.src = currentPhoto;
    });
  };

  const handleNativeShare = async () => {
    setIsGeneratingImage(true);
    try {
      const blob = await generateCanvasImage();
      if (blob && navigator.share && navigator.canShare) {
        const file = new File([blob], `mi-plato-${recipe.id}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `Cocinando con la Nonna: ${recipe.title}`,
            text: shareText,
            files: [file],
          });
          setIsGeneratingImage(false);
          return;
        }
      }

      // Fallback native share text
      if (navigator.share) {
        await navigator.share({
          title: `Cocinando con la Nonna: ${recipe.title}`,
          text: shareText,
          url: window.location.href,
        });
      } else {
        handleShareWhatsApp();
      }
    } catch {
      // User cancelled or share failed
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleDownloadCard = async () => {
    setIsGeneratingImage(true);
    try {
      const blob = await generateCanvasImage();
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `plato-nonna-${recipe.title.toLowerCase().replace(/\s+/g, '-')}.png`;
        a.click();
        URL.revokeObjectURL(url);
        if (showToast) showToast('¡Imagen descargada!');
      }
    } catch {
      // ignore
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-dish-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-[#FAF6EF] rounded-t-[36px] sm:rounded-[36px] shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-5 pt-4 pb-3 bg-white/90 backdrop-blur-md border-b border-[#EFE7D8] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#FFF0EB] text-[#FF5A1F] flex items-center justify-center shadow-2xs">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 id="share-dish-modal-title" className="font-display text-base font-bold text-stone-900 leading-tight">
                Compartir mi plato
              </h3>
              <p className="text-[10px] text-stone-500">
                ¡Mostrale al mundo lo que cocinaste con la Nonna!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
            title="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-4">
          
          {/* Card Preview */}
          <div className="relative rounded-3xl overflow-hidden bg-white border-2 border-orange-200 shadow-md">
            
            {/* Image Box */}
            <div className="relative h-60 w-full overflow-hidden bg-stone-900">
              <img
                src={currentPhoto}
                alt={recipe.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

              {/* Watermark badge */}
              <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1.5 text-[10px] font-black text-[#FF5A1F]">
                <NonnaLogo size="sm" className="w-4 h-4" />
                <span>Cocinada con Nonna 👵</span>
              </div>

              {/* Button to take photo or change */}
              <div className="absolute top-3 right-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{photoUrl ? 'Cambiar foto' : 'Subir tu foto'}</span>
                </button>
              </div>

              {/* Title & Info on image */}
              <div className="absolute bottom-3 inset-x-3 text-white">
                <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider block">
                  {recipe.timeMinutes} min · {recipe.difficulty}
                </span>
                <h4 className="font-display text-lg font-bold leading-tight drop-shadow-sm">
                  {recipe.title}
                </h4>
              </div>
            </div>

            {/* Hidden native camera/file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Card Footer details */}
            <div className="p-3.5 bg-white space-y-2 text-xs">
              <div className="flex items-center justify-between text-[11px] text-stone-600">
                <span className="font-bold text-[#546538] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Alimentos salvados:</span>
                </span>
                <span className="font-bold text-[#FF5A1F]">#ZeroWaste</span>
              </div>
              <p className="text-[11px] text-stone-700 bg-orange-50/70 p-2 rounded-xl border border-orange-100 font-medium">
                {ingredientsSummary}
              </p>
            </div>
          </div>

          {/* Prompt to take own photo if not yet taken */}
          {!photoUrl && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 px-3 rounded-2xl bg-white hover:bg-orange-50 border-2 border-dashed border-[#FF5A1F]/40 hover:border-[#FF5A1F] text-[#FF5A1F] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98 shadow-2xs"
            >
              <Camera className="w-4 h-4" />
              <span>Sacale una foto a tu plato recién salido</span>
            </button>
          )}

          {/* Quick Share Buttons */}
          <div className="space-y-2 pt-1">
            <span className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider">
              Elegí cómo compartirlo:
            </span>

            {/* 1. WhatsApp Button (Primary) */}
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="w-full py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20BA5C] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Compartir en WhatsApp</span>
            </button>

            {/* 2. Redes sociales / Web Share API */}
            <button
              type="button"
              onClick={handleNativeShare}
              disabled={isGeneratingImage}
              className="w-full py-2.5 px-4 rounded-2xl bg-[#FF5A1F] hover:bg-[#E44811] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer disabled:opacity-50"
            >
              <Share2 className="w-4 h-4" />
              <span>{isGeneratingImage ? 'Generando imagen...' : 'Compartir en Instagram / Redes'}</span>
            </button>

            {/* 3. Secondary tools: Copiar texto & Descargar imagen */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyText}
                className="py-2 px-3 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 shadow-2xs"
              >
                {copiedText ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-bold">¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-stone-500" />
                    <span>Copiar texto</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadCard}
                disabled={isGeneratingImage}
                className="py-2 px-3 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 shadow-2xs disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-stone-500" />
                <span>Descargar tarjeta</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
