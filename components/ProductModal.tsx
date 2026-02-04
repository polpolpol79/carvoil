
import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, ShieldCheck, Zap, Wind, Wrench, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { Product } from '../types';

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  darkMode: boolean;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, isOpen, onClose, onAddToCart, darkMode }) => {
  const [currentImgIdx, setCurrentImgIdx] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  useEffect(() => {
    setCurrentImgIdx(0);
    setFullscreenImage(null);

    if (isOpen && product) {
      const schema = {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": product.name,
        "image": product.images || [product.img],
        "description": product.description,
        "sku": product.id,
        "brand": {
          "@type": "Brand",
          "name": "CARVO"
        },
        "offers": {
          "@type": "Offer",
          "url": window.location.href,
          "priceCurrency": "ILS",
          "price": product.price,
          "availability": product.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          "itemCondition": "https://schema.org/NewCondition"
        }
      };

      const scriptId = 'product-schema-script';
      let script = document.getElementById(scriptId) as HTMLScriptElement;
      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.text = JSON.stringify(schema);
    }
  }, [product, isOpen]);

  if (!product) return null;

  const images = product.images || [product.img];

  const handleSwipe = (endX: number) => {
    if (touchStart === null) return;
    const diff = touchStart - endX;
    const threshold = 50;

    if (Math.abs(diff) > threshold) {
      if (diff > 0 && currentImgIdx < images.length - 1) {
        setCurrentImgIdx(prev => prev + 1);
      } else if (diff < 0 && currentImgIdx > 0) {
        setCurrentImgIdx(prev => prev - 1);
      }
    }
    setTouchStart(null);
  };

  return (
    <>
      {fullscreenImage && (
        <div 
          className="fixed inset-0 z-[400] flex items-center justify-center bg-black/95 backdrop-blur-2xl transition-all duration-300 animate-in fade-in zoom-in"
          onClick={() => setFullscreenImage(null)}
        >
          <button 
            onClick={() => setFullscreenImage(null)}
            className="absolute top-8 left-8 p-4 bg-white/10 rounded-full hover:bg-orange-600 transition-all z-[410] text-white"
          >
            <X size={40} />
          </button>
          <img 
            src={fullscreenImage} 
            alt="Product Zoom" 
            className="max-w-[95%] max-h-[90vh] object-contain shadow-2xl rounded-3xl"
          />
          <div className="absolute bottom-10 text-white/40 text-[12px] font-black uppercase tracking-[0.6em] italic">
            TACTICAL_VIEWER // 8K_RESOLUTION_MODE
          </div>
        </div>
      )}

      <div 
        className={`fixed inset-0 z-[250] transition-opacity duration-500 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} bg-black/90 backdrop-blur-xl`}
        onClick={onClose}
      />
      
      <div className={`fixed inset-x-4 top-[5%] bottom-[5%] lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:w-[1200px] xl:w-[1400px] z-[260] transition-all duration-700 transform ${isOpen ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-32 scale-95'} 
        ${darkMode ? 'bg-[#0a0a0a] text-white' : 'bg-white text-black'} border border-white/10 rounded-[3rem] lg:rounded-[4rem] overflow-hidden flex flex-col lg:flex-row shadow-[0_50px_100px_rgba(0,0,0,0.5)]`}>
        
        <button onClick={onClose} className="absolute top-6 right-6 z-[280] p-3 bg-black/60 backdrop-blur-md rounded-2xl text-white lg:hidden shadow-2xl">
          <X className="w-6 h-6" />
        </button>

        {/* Gallery Section - Favoring image size (65% width) */}
        <div className="relative w-full lg:w-[65%] h-[40vh] lg:h-full bg-black border-b lg:border-b-0 lg:border-l border-white/10 overflow-hidden group/gallery">
          <div 
            className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] touch-pan-y"
            style={{ transform: `translateX(${currentImgIdx * 100}%)` }}
            onTouchStart={(e) => setTouchStart(e.touches[0].clientX)}
            onTouchEnd={(e) => handleSwipe(e.changedTouches[0].clientX)}
          >
            {images.map((imgUrl, i) => (
              <div 
                key={i} 
                className="w-full h-full shrink-0 flex-none relative cursor-zoom-in"
                onClick={() => setFullscreenImage(imgUrl)}
              >
                <img src={imgUrl} alt={`${product.name} ${i}`} className="w-full h-full object-cover opacity-70 group-hover/gallery:opacity-100 transition-opacity duration-1000" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover/gallery:opacity-100 transition-opacity bg-black/60 p-6 rounded-full backdrop-blur-xl pointer-events-none border border-white/20">
                  <ZoomIn className="w-10 h-10 text-white" />
                </div>
              </div>
            ))}
          </div>

          {images.length > 1 && (
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-[275]">
              {images.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-2 rounded-full transition-all duration-500 ${i === currentImgIdx ? 'w-10 bg-orange-600' : 'w-2 bg-white/30'} cursor-pointer hover:bg-white/50`}
                  onClick={(e) => { e.stopPropagation(); setCurrentImgIdx(i); }}
                />
              ))}
            </div>
          )}

          {images.length > 1 && (
            <>
              <button 
                onClick={(e) => { e.stopPropagation(); currentImgIdx > 0 && setCurrentImgIdx(prev => prev - 1); }}
                className={`absolute right-8 top-1/2 -translate-y-1/2 p-4 bg-black/60 text-white rounded-2xl opacity-0 group-hover/gallery:opacity-100 transition-all z-[275] border border-white/10 hover:bg-orange-600 hover:text-black ${currentImgIdx === 0 ? 'pointer-events-none opacity-0' : ''}`}
              >
                <ChevronRight size={32} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); currentImgIdx < images.length - 1 && setCurrentImgIdx(prev => prev + 1); }}
                className={`absolute left-8 top-1/2 -translate-y-1/2 p-4 bg-black/60 text-white rounded-2xl opacity-0 group-hover/gallery:opacity-100 transition-all z-[275] border border-white/10 hover:bg-orange-600 hover:text-black ${currentImgIdx === images.length - 1 ? 'pointer-events-none opacity-0' : ''}`}
              >
                <ChevronLeft size={32} />
              </button>
            </>
          )}

          <div className="absolute bottom-12 right-12 text-right z-10 hidden lg:block pointer-events-none">
             <div className="text-[12px] font-black uppercase tracking-[0.5em] opacity-40 mb-2 italic">Unit Status: Ready_</div>
             <h2 className="text-6xl font-black italic tracking-tighter text-white leading-none uppercase">{product.name}</h2>
          </div>
        </div>

        {/* Info Section - More compact (35% width) to avoid line stretching */}
        <div className="flex-1 lg:w-[35%] flex flex-col h-full overflow-hidden p-8 lg:p-16 text-right">
          <div className="hidden lg:flex justify-between items-start mb-16">
            <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-2xl transition-all group">
              <X className="w-10 h-10 group-hover:rotate-90 transition-transform" />
            </button>
            <div className="text-[12px] font-black uppercase opacity-30 tracking-widest text-left">
              Protocol Specs // ISR_2050<br/>
              CARVO_SYSTEMS_VERIFIED
            </div>
          </div>

          <div className="lg:hidden mb-6">
            <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-none">{product.name}</h2>
            <div className="text-[10px] font-black uppercase opacity-40 mt-2 tracking-widest">Product Catalogue // 2026</div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-10 lg:space-y-16 no-scrollbar pr-2 lg:pr-4">
            <section>
              <h3 className="text-[13px] lg:text-[14px] font-black uppercase text-orange-600 tracking-[0.3em] mb-4 lg:mb-8 border-r-4 border-orange-600/30 pr-4 italic">תיאור המערכת_</h3>
              <p className={`text-[16px] lg:text-[18px] leading-relaxed font-bold italic ${darkMode ? 'opacity-70' : 'opacity-80'}`}>
                {product.description || "מערכת חילוץ טקטית מתקדמת המבוססת על טכנולוגיית CARVO 2050. תוכננה לעמוד בתנאי קיצון ולספק מענה מיידי."}
              </p>
            </section>

            <section className="grid grid-cols-2 gap-4 lg:gap-6">
              {[
                { label: "עמידות בתקן", val: "IP68 MIL", icon: <ShieldCheck className="w-6 h-6"/> },
                { label: "מהירות תגובה", val: "<60s", icon: <Zap className="w-6 h-6"/> },
                { label: "תאימות רכב", val: "Universal", icon: <Wrench className="w-6 h-6"/> },
                { label: "מערכת קירור", val: "Active AI", icon: <Wind className="w-6 h-6"/> },
              ].map((spec, i) => (
                <div key={i} className={`p-6 lg:p-8 rounded-[2rem] lg:rounded-[2.5rem] hyper-glass border-white/10 transition-all hover:scale-105 hover:border-orange-600/30 ${!darkMode && 'bg-neutral-50 border-black/5 shadow-md'}`}>
                   <div className="text-orange-600 opacity-50 mb-4">{spec.icon}</div>
                   <div className="text-[10px] lg:text-[11px] font-black uppercase opacity-40 mb-2 tracking-widest">{spec.label}</div>
                   <div className="text-sm lg:text-lg font-black italic text-orange-600 leading-none">{spec.val}</div>
                </div>
              ))}
            </section>
          </div>

          <div className="pt-10 lg:pt-16 border-t border-orange-600/10 flex items-center justify-between gap-8 lg:gap-12">
            <div className="flex flex-col">
              <span className="text-[12px] font-black uppercase opacity-40 italic mb-2 tracking-widest">מחיר השקעה_</span>
              <span className="text-4xl lg:text-7xl font-black italic tracking-tighter text-orange-600">₪{product.price}</span>
            </div>
            <button 
              onClick={() => { onAddToCart(product); onClose(); }}
              className="flex-1 py-6 lg:py-10 bg-orange-600 text-black font-black italic text-lg lg:text-xl uppercase rounded-[2rem] lg:rounded-[2.5rem] shadow-[0_20px_50px_rgba(234,88,12,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-4 lg:gap-6 z-[280]"
            >
              <span className="tracking-[0.2em]">הוסף לעגלה_</span>
              <ShoppingBag className="w-7 h-7 lg:w-9 lg:h-9" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
