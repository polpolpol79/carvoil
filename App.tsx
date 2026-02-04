
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  ShoppingBag, Zap, Wind, Sun, Moon, 
  Wrench, Star, Mail, Loader2, ArrowDown, ChevronRight, ChevronLeft, 
  AlertTriangle, Users, Wallet, Activity, Menu, X, ChevronDown, UserCircle,
  FileText, BarChart3, ShieldAlert, Download, Layers, Car, Bike, Truck, Clock, Skull, Footprints,
  Briefcase, CheckCircle2, TrendingUp, TrendingDown, ShieldCheck, XCircle, Terminal, Cpu, ArrowDownIcon, Check,
  Instagram, Facebook, Twitter
} from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { ThinMotion } from './components/ThinMotion';
import { BlueprintBackground } from './components/BlueprintBackground';
import { SafetyAssistant } from './components/SafetyAssistant';
import { CartDrawer } from './components/CartDrawer';
import { ProductModal } from './components/ProductModal';
import { InfoModal } from './components/InfoModal';
import { FloatingBottomBar } from './components/FloatingBottomBar';
import { TacticalGridBackground } from './components/TacticalGridBackground';
import { CookieBanner } from './components/CookieBanner';
import { Product, Category, CartItem } from './types';
import { shopifyFetch, GET_COLLECTIONS_QUERY, GET_COLLECTION_PRODUCTS_QUERY } from './lib/shopify';
import { trackAddToCart, trackProductView } from './lib/analytics';
import { STORE_CONFIG } from './store.config';

const PaymentIconsFooter = ({ darkMode }: { darkMode: boolean }) => (
  <div className="flex items-center justify-center gap-6 opacity-80 transition-all duration-700 mb-6 lg:mb-10">
    <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4 w-auto lg:h-5" />
    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6 w-auto lg:h-8" />
    <img src="https://upload.wikimedia.org/wikipedia/commons/b/b0/Apple_Pay_logo.svg" alt="Apple Pay" className={`h-5 w-auto lg:h-6 ${darkMode ? 'invert' : ''}`} />
    <img src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" alt="Google Pay" className={`h-5 w-auto lg:h-6 ${darkMode ? 'invert' : ''}`} />
    <div className="flex items-center gap-1 bg-[#00D2D2] text-white px-2 py-0.5 rounded text-[9px] lg:text-[10px] font-black italic tracking-tighter shadow-sm">bit</div>
  </div>
);

const CarvoLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' | 'massive' | 'hero' }> = ({ size = 'md' }) => {
  const sizes = {
    sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl', massive: 'text-[10vw] md:text-[8vw]', hero: 'text-[12vw] md:text-[10rem]'
  };
  const oSizes = {
    sm: 'w-[0.75em] h-[0.75em] border-[3px]', md: 'w-[0.75em] h-[0.75em] border-[4px]', lg: 'w-[0.75em] h-[0.75em] border-[6px]', massive: 'w-[0.75em] h-[0.75em] border-[1.2vw]', hero: 'w-[0.75em] h-[0.75em] border-[1.2rem]'
  };
  return (
    <div dir="ltr" className={`massive-logo ${sizes[size]} flex items-center leading-none tracking-[-0.05em] select-none inline-flex hero-stabilizer`}>
      <span className="block">CARV</span>
      <div className={`relative ${oSizes[size]} rounded-full border-orange-600 flex items-center justify-center ml-[0.05em]`}>
         <div className="w-[0.2em] h-[0.2em] bg-orange-600 rounded-full" />
      </div>
    </div>
  );
};

const CardSkeleton: React.FC<{ darkMode: boolean }> = ({ darkMode }) => (
  <div className={`w-full h-full rounded-[35px] lg:rounded-[3rem] overflow-hidden flex flex-col border ${darkMode ? 'bg-white/[0.02] border-white/5' : 'bg-white border-black/5'}`}>
    <div className="aspect-[16/9] skeleton opacity-20" />
    <div className="p-8 lg:p-12 space-y-4">
      <div className="flex justify-between">
        <div className="h-6 w-1/2 skeleton rounded opacity-20" />
        <div className="h-6 w-1/4 skeleton rounded opacity-20" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-full skeleton rounded opacity-10" />
        <div className="h-3 w-full skeleton rounded opacity-10" />
      </div>
      <div className="h-14 w-full skeleton rounded-xl opacity-20 mt-4" />
    </div>
  </div>
);

export const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategoryHandle, setActiveCategoryHandle] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [bundleProducts, setBundleProducts] = useState<Product[]>([]);
  const [isProductsLoading, setIsProductsLoading] = useState(false);
  const [isBundlesLoading, setIsBundlesLoading] = useState(false);
  
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('carvo_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [infoModalType, setInfoModalType] = useState<string | null>(null);
  const [activeProdIdx, setActiveProdIdx] = useState(0);
  const [activeBundleIdx, setActiveBundleIdx] = useState(0);
  
  const touchStartRef = useRef<number | null>(null);
  const [isSwiping, setIsSwiping] = useState(false);

  useEffect(() => {
    localStorage.setItem('carvo_cart', JSON.stringify(cart));
  }, [cart]);

  const mapShopifyProduct = (node: any, collectionHandle: string): Product => {
    const allImages = node.images?.edges?.map((e: any) => e.node.url) || [];
    const fullDesc = node.description || "";
    const shortDescLines = fullDesc.split('\n').map(line => line.trim()).filter(line => line.length > 0).slice(0, 4);

    return {
      id: node.variants.edges[0].node.id, 
      collectionHandle,
      handle: node.handle, 
      name: node.title, 
      price: Math.round(parseFloat(node.priceRange.minVariantPrice.amount)),
      currency: "₪", 
      description: fullDesc, 
      specs: shortDescLines,
      img: allImages[0] || "https://images.unsplash.com/photo-1621905252507-b35482cd34b4?w=800",
      images: allImages.length > 0 ? allImages : ["https://images.unsplash.com/photo-1621905252507-b35482cd34b4?w=800"],
      available: node.availableForSale,
      featured: node.handle.includes('pro') || node.handle.includes('ultimate') || node.title.toLowerCase().includes('ultimate')
    };
  };

  useEffect(() => {
    document.body.className = darkMode ? 'dark' : '';
    const initShopify = async () => {
      const response = await shopifyFetch({ query: GET_COLLECTIONS_QUERY, variables: { first: 50 } });
      if (response.data?.collections?.edges) {
        const allCollections = response.data.collections.edges.map(({ node }: any) => ({
          id: node.handle, label: node.title
        }));

        setCategories(allCollections);
        if (allCollections.length > 0) setActiveCategoryHandle(allCollections[0].id);

        const bundleColl = allCollections.find((c: any) => c.id.toLowerCase().includes('bundle') || c.label.includes('חבילה'));
        if (bundleColl) {
          setIsBundlesLoading(true);
          const bundleResponse = await shopifyFetch({ query: GET_COLLECTION_PRODUCTS_QUERY, variables: { handle: bundleColl.id, first: 20 } });
          if (bundleResponse.data?.collection?.products?.edges) {
            const mappedBundles = bundleResponse.data.collection.products.edges.map(({ node }: any) => mapShopifyProduct(node, bundleColl.id));
            setBundleProducts(mappedBundles);
          }
          setIsBundlesLoading(false);
        }
      }
    };
    initShopify();
  }, [darkMode]);

  useEffect(() => {
    if (!activeCategoryHandle) return;
    const fetchProducts = async () => {
      setIsProductsLoading(true);
      const response = await shopifyFetch({ query: GET_COLLECTION_PRODUCTS_QUERY, variables: { handle: activeCategoryHandle, first: 30 } });
      if (response.data?.collection?.products?.edges) {
        const mapped = response.data.collection.products.edges.map(({ node }: any) => mapShopifyProduct(node, activeCategoryHandle));
        setProducts(mapped);
        setActiveProdIdx(0);
      }
      setIsProductsLoading(false);
    };
    fetchProducts();
  }, [activeCategoryHandle]);

  const addToCart = (p: Product) => {
    if (!p.available) return;
    setCart(prev => {
      const ex = prev.find(i => i.productId === p.id);
      if (ex) return prev.map(i => i.productId === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { productId: p.id, quantity: 1, product: p }];
    });
    trackAddToCart(p);
    setIsCartOpen(true);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = e.touches[0].clientX;
    setIsSwiping(false);
  };

  const handleTouchEnd = (type: 'products' | 'bundles', endX: number) => {
    if (touchStartRef.current === null) return;
    const diff = touchStartRef.current - endX;
    const threshold = 40;
    const dataLength = type === 'products' ? products.length : bundleProducts.length;
    const activeIdx = type === 'products' ? activeProdIdx : activeBundleIdx;
    const setter = type === 'products' ? setActiveProdIdx : setActiveBundleIdx;

    if (Math.abs(diff) > threshold) {
      setIsSwiping(true);
      if (diff < 0 && activeIdx < dataLength - 1) setter(p => p + 1);
      if (diff > 0 && activeIdx > 0) setter(p => p - 1);
    }
    touchStartRef.current = null;
  };

  const HeroSection = () => (
    <header className="relative min-h-[85vh] lg:min-h-[75vh] py-12 lg:py-16 flex flex-col items-center justify-center px-6 z-10 text-center overflow-hidden">
      <TacticalGridBackground darkMode={darkMode} />
      <ThinMotion className="relative z-20 flex flex-col items-center hero-stabilizer w-full max-w-7xl">
        <div className={`text-[10px] lg:text-[12px] font-black uppercase tracking-[1.2em] lg:tracking-[2.5em] mb-8 lg:mb-6 opacity-30 select-none ${darkMode ? 'text-white' : 'text-black'}`}>[AUTHENTIC_BRAND_CORE]</div>
        <div className="mb-8 lg:mb-6 opacity-90 hover:opacity-100 transition-opacity duration-700"><CarvoLogo size="hero" /></div>
        <h1 className="text-4xl lg:text-[7.5rem] font-black italic uppercase leading-[0.85] tracking-[-0.05em] mb-12 lg:mb-16 max-w-4xl lg:max-w-7xl mx-auto px-4">
          מתקדמים ל-CARVO לעתיד <br/>
          <span className="opacity-40 text-3xl lg:text-[5.5rem]">חסכוני ובטוח יותר</span>
        </h1>
        <button 
          onClick={() => document.getElementById('crisis-protocol')?.scrollIntoView({ behavior: 'smooth' })} 
          className="flex items-center gap-6 px-12 lg:px-16 py-6 lg:py-6 hyper-glass border border-orange-600/30 text-orange-600 font-black italic uppercase tracking-widest text-lg lg:text-xl rounded-2xl lg:rounded-3xl shadow-[0_0_60px_rgba(234,88,12,0.1)] active:scale-95 hover:shadow-[0_0_80px_rgba(234,88,12,0.25)] hover:border-orange-600 transition-all group"
        >
          <span>פרוטוקול המשבר</span>
          <ArrowDown size={28} className="group-hover:translate-y-2 transition-transform duration-500 ease-out" />
        </button>
      </ThinMotion>
    </header>
  );

  const RALBADSection = () => {
    const [isAnimating, setIsAnimating] = useState(false);
    const sectionRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setIsAnimating(true); }, { threshold: 0.2 });
      if (sectionRef.current) observer.observe(sectionRef.current);
      return () => observer.disconnect();
    }, []);

    const vehicleData = [
      { type: "רכבים פרטיים", count: 12450, icon: <Car size={22}/>, color: "bg-red-600" },
      { type: "אופנועים וקטנועים", count: 3820, icon: <Bike size={22}/>, color: "bg-red-500" },
      { type: "הולכי רגל (נפגעים)", count: 2480, icon: <Footprints size={22}/>, color: "bg-red-700" },
      { type: "אופניים וקורקינטים", count: 2120, icon: <Zap size={22}/>, color: "bg-red-400" }
    ];

    const criticalStats = [
      { label: "מקרי מוות ביום", val: "1.3", icon: <Skull size={24} /> },
      { label: "השעות הקטלניות", val: "15:00-16:00", icon: <Clock size={24} /> },
      { label: "עמידה בשוליים", val: "25%", icon: <ShieldAlert size={24} /> },
      { label: "המתנה לגרר", val: '3.5 שעות', icon: <Truck size={24} /> }
    ];

    return (
      <section ref={sectionRef} className="relative z-10 py-16 lg:py-16 px-6 max-w-7xl mx-auto text-right">
        <ThinMotion>
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-20 lg:mb-12 border-r-8 border-red-600 pr-10">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-6 mb-6">
                <div className="text-[12px] lg:text-[14px] font-black uppercase text-red-600 tracking-[0.3em] italic flex items-center gap-3">
                  <ShieldAlert size={20} /> RALBAD_2025_CORE
                </div>
                <a href="https://www.gov.il/BlobFolder/reports/2025_summary_ralbad/he/summry_ralbad_25.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-5 py-2.5 rounded-xl border border-red-600/30 text-red-600 font-black italic uppercase tracking-tighter text-[11px] lg:text-[12px] hover:bg-red-600 hover:text-white transition-all"><Download size={16} /><span>הורדת הדוח המלא</span></a>
              </div>
              <h2 className="text-4xl lg:text-7xl font-black italic uppercase leading-none tracking-tighter">דוח רלב"ד <span className="text-red-600 opacity-80">קריטי</span></h2>
            </div>
          </div>
        </ThinMotion>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-24 gap-y-10 lg:gap-y-6 mb-20 lg:mb-12">
          {vehicleData.map((veh, i) => (
            <div key={i} className="space-y-4 lg:space-y-2">
              <div className="flex justify-between items-center text-[13px] lg:text-[14px] font-black italic uppercase tracking-widest opacity-70">
                <div className="flex items-center gap-4 text-red-600">{veh.icon} <span className={darkMode ? 'text-white' : 'text-black'}>{veh.type}</span></div>
                <div className="text-red-600 text-xl lg:text-xl">{isAnimating ? veh.count.toLocaleString() : 0}</div>
              </div>
              <div className={`h-3 lg:h-3 w-full rounded-full overflow-hidden ${darkMode ? 'bg-white/10' : 'bg-black/10'}`}><div className={`h-full rounded-full transition-all duration-[2000ms] ${veh.color}`} style={{ width: isAnimating ? `${(veh.count / 13500) * 100}%` : '0%' }} /></div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-6 mb-10 lg:mb-6">
            {criticalStats.map((stat, i) => (
              <div key={i} className={`p-8 lg:p-10 rounded-[3rem] lg:rounded-[2.5rem] border transition-all hover:scale-[1.05] hover:shadow-2xl ${darkMode ? 'hyper-glass border-white/10' : 'bg-white border-black/5 shadow-xl'}`}>
                <div className="text-red-600 mb-6 lg:mb-4 opacity-80">{stat.icon}</div>
                <div className="text-[10px] lg:text-[11px] font-black uppercase tracking-widest opacity-40 mb-3 lg:mb-2">{stat.label}</div>
                <div className="text-2xl lg:text-3xl font-black italic text-red-600 leading-none">{stat.val}</div>
              </div>
            ))}
        </div>
        <p className="text-[11px] lg:text-[12px] font-bold italic opacity-40 text-right pr-6">* (נתונים מאומתים: כ-25% מהתאונות הקטלניות בדרכים בין-עירוניות מתרחשות בשולי הכביש עקב עצירה לא בטוחה)</p>
      </section>
    );
  };

  const CrisisProtocolSection = () => (
    <section id="crisis-protocol" className="relative z-10 py-16 lg:py-16 px-6 max-w-7xl mx-auto text-right">
      <ThinMotion>
        <div className="mb-16 lg:mb-12">
          <h2 className="text-4xl lg:text-8xl font-black italic uppercase tracking-tighter leading-none mb-6 lg:mb-4 flex flex-wrap items-center justify-start gap-x-4 lg:gap-x-8"><span className="text-red-600">המשבר</span><span className="opacity-40 text-3xl lg:text-5xl">VS</span><span className="text-orange-600">CARVO</span></h2>
          <div className="text-[12px] lg:text-[13px] font-black uppercase tracking-[0.6em] opacity-30 italic">ANALYSIS_PROTOCOL_2026_STRATEGY</div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
          <div className={`p-10 lg:p-12 rounded-[4rem] lg:rounded-[3rem] border transition-all ${darkMode ? 'bg-red-950/20 border-red-900/40' : 'bg-red-50 border-red-200 shadow-xl'}`}>
            <div className="flex items-center gap-6 mb-12 lg:mb-8"><div className="w-14 h-14 lg:w-16 lg:h-16 bg-red-600 rounded-full flex items-center justify-center text-black shadow-lg shadow-red-600/20"><AlertTriangle size={28}/></div><h3 className="text-2xl lg:text-4xl font-black italic uppercase tracking-tighter">כשנתקעים... (הסיוט)</h3></div>
            <ul className="space-y-8 lg:space-y-6 mb-16 lg:mb-10">
              {[ { label: "3.5 שעות המתנה", detail: "סיכון MAX!", icon: <Clock size={24}/> }, { label: "₪500", detail: "אובדן יום עבודה", icon: <Briefcase size={24}/> }, { label: "₪500", detail: "עלות גרירה ממוצעת", icon: <Truck size={24}/> }, { label: "₪500 - ₪4,000", detail: "עלויות תיקון במוסך", icon: <Wrench size={24}/> } ].map((item, i) => (
                <li key={i} className="flex items-center justify-between border-b border-red-600/10 pb-6 lg:pb-4"><div className="flex items-center gap-6"><span className="text-red-600 opacity-60">{item.icon}</span><span className="text-xl lg:text-xl font-black italic uppercase">{item.label}</span></div><span className="text-[13px] lg:text-[13px] font-black uppercase opacity-40 italic">{item.detail}</span></li>
              ))}
            </ul>
            <div className="pt-10 lg:pt-8 border-t border-red-600/20 flex justify-between items-end"><div className="text-[13px] lg:text-[13px] font-black uppercase opacity-40 italic">COST_PER_EVENT</div><div className="text-4xl lg:text-5xl font-black italic text-red-600 tracking-tighter">₪1,500 - ₪5,000</div></div>
          </div>
          <div className={`p-10 lg:p-12 rounded-[4rem] lg:rounded-[3rem] border transition-all ${darkMode ? 'hyper-glass border-orange-600/30 shadow-[0_0_100px_rgba(234,88,12,0.1)]' : 'bg-white border-orange-200 shadow-2xl'}`}>
            <div className="flex items-center gap-6 mb-12 lg:mb-8"><div className="w-14 h-14 lg:w-16 lg:h-16 bg-orange-600 rounded-full flex items-center justify-center text-black shadow-lg shadow-orange-600/20"><Zap size={28}/></div><h3 className="text-2xl lg:text-4xl font-black italic uppercase tracking-tighter">פרוטוקול CARVO</h3></div>
            <ul className="space-y-8 lg:space-y-6 mb-16 lg:mb-10">
              {[ { label: "4 דקות", detail: "וחזרת לכביש בבטחה", icon: <Zap size={24}/> }, { label: "אין זמן אבוד", detail: "המשך יום כרגיל", icon: <Sun size={24}/> }, { label: "עצמאות מלאה", detail: "הפתרון תמיד בבגאז'", icon: <ShieldCheck size={24}/> }, { label: "אפס הפתעות", detail: "מערכת מוכנה לכל תרחיש", icon: <CheckCircle2 size={24}/> } ].map((item, i) => (
                <li key={i} className="flex items-center justify-between border-b border-orange-600/10 pb-6 lg:pb-4"><div className="flex items-center gap-6"><span className="text-orange-600 opacity-60">{item.icon}</span><span className="text-xl lg:text-xl font-black italic uppercase">{item.label}</span></div><span className="text-[13px] lg:text-[13px] font-black uppercase opacity-40 italic">{item.detail}</span></li>
              ))}
            </ul>
            <div className="pt-10 lg:pt-8 border-t border-orange-600/20 flex justify-center"><button onClick={() => document.getElementById('bundles')?.scrollIntoView({behavior:'smooth'})} className="flex items-center gap-6 px-16 lg:px-20 py-6 lg:py-6 bg-orange-600 text-black rounded-2xl lg:rounded-3xl font-black italic uppercase tracking-widest text-lg lg:text-xl hover:scale-105 active:scale-95 shadow-2xl shadow-orange-600/30 transition-all"><span>גש לחבילה משתלמת</span><ChevronLeft size={24}/></button></div>
          </div>
        </div>
      </ThinMotion>
    </section>
  );

  return (
    <div className={`min-h-screen transition-all duration-1000 relative overflow-x-hidden pb-12 ${darkMode ? 'text-white' : 'text-black'}`} dir="rtl">
      <BlueprintBackground darkMode={darkMode} />
      
      {/* Desktop Navigation Overlay */}
      <nav className="fixed top-0 left-0 right-0 z-[200] p-6 lg:p-8 lg:px-20 flex justify-between items-start pointer-events-none gap-4">
        <div className="flex items-center gap-4 p-3 lg:p-4 px-6 lg:px-10 rounded-full hyper-glass border-white/20 shadow-2xl pointer-events-auto transition-all hover:border-orange-600/30">
            <button onClick={() => setIsMenuOpen(true)} className="p-2 lg:p-2.5 rounded-full hover:bg-white/10 group transition-all shrink-0"><Menu size={24} className="lg:w-7 lg:h-7 group-hover:text-orange-600" /></button>
            <div className="w-px h-8 lg:h-10 mx-2 lg:mx-4 bg-white/20 shrink-0" />
            <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="shrink-0 overflow-hidden"><div className="scale-90 lg:scale-110 origin-right"><CarvoLogo size="md" /></div></button>
        </div>
        <div className="flex items-center gap-4 p-3 lg:p-4 px-6 lg:px-10 rounded-full hyper-glass border-white/20 shadow-2xl pointer-events-auto transition-all hover:border-orange-600/30">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 lg:p-2.5 opacity-90 hover:opacity-100 transition-all shrink-0">{darkMode ? <Sun size={24} className="lg:w-7 lg:h-7" /> : <Moon size={24} className="lg:w-7 lg:h-7" />}</button>
            <div className="w-px h-8 lg:h-10 mx-2 lg:mx-4 bg-white/20 shrink-0" />
            <button onClick={() => setIsCartOpen(true)} className="p-2 lg:p-2.5 group relative transition-all shrink-0">
                <ShoppingBag size={24} className="lg:w-7 lg:h-7 group-hover:text-orange-600" />
                {cart.length > 0 && <div className="absolute top-2 left-2 lg:top-2 lg:left-2 w-3 h-3 bg-orange-600 rounded-full border-2 border-black animate-pulse" />}
            </button>
        </div>
      </nav>

      {/* Side Menu Drawer - Functional for Desktop */}
      <div className={`fixed inset-0 z-[300] transition-opacity duration-700 ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} bg-black/70 backdrop-blur-md`} onClick={() => setIsMenuOpen(false)}>
        <div className={`absolute top-0 right-0 h-full w-full max-w-sm lg:max-w-md bg-black border-l border-white/10 shadow-3xl transition-transform duration-700 ease-out p-12 lg:p-16 flex flex-col justify-between ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`} onClick={e => e.stopPropagation()}>
          <div className="overflow-y-auto no-scrollbar pr-2">
            <div className="flex justify-between items-center mb-16 lg:mb-16">
              <CarvoLogo size="md" />
              <button onClick={() => setIsMenuOpen(false)} className="p-3 hover:bg-white/10 rounded-2xl transition-all text-white"><X size={32} /></button>
            </div>
            <ul className="space-y-8 lg:space-y-10 text-right">
              {[
                { id: 'showroom', label: 'Showroom_', icon: <Layers size={24}/> },
                { id: 'crisis-protocol', label: 'Crisis Protocol_', icon: <AlertTriangle size={24}/> },
                { id: 'bundles', label: 'Bundle Offers_', icon: <Zap size={24}/> },
                { id: 'faq', label: 'Information_', icon: <FileText size={24}/> }
              ].map((item, i) => (
                <li key={i}>
                  <button 
                    onClick={() => {
                      if (item.id !== 'showroom') {
                        setIsMenuOpen(false);
                        document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="flex items-center justify-end gap-6 text-2xl lg:text-3xl font-black italic uppercase tracking-tighter hover:text-orange-600 transition-all group w-full"
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity"><ChevronLeft size={24}/></span>
                    <span>{item.label}</span>
                    <span className="text-orange-600 opacity-40">{item.icon}</span>
                  </button>

                  {/* DESKTOP ONLY: Categories Sub-menu (Synchronized with mobile functionality) */}
                  {item.id === 'showroom' && categories.length > 0 && (
                    <div className="hidden lg:grid grid-cols-1 gap-4 mt-8 mr-12 border-r-2 border-orange-600/20 pr-6 transition-all">
                       {categories.map((cat, idx) => (
                         <button
                           key={cat.id}
                           onClick={() => {
                             setActiveCategoryHandle(cat.id);
                             setIsMenuOpen(false);
                             document.getElementById('showroom')?.scrollIntoView({ behavior: 'smooth' });
                           }}
                           className={`block w-full text-right text-xl font-black italic uppercase tracking-tighter transition-all hover:text-orange-600 hover:translate-x-[-8px] ${activeCategoryHandle === cat.id ? 'text-orange-600' : 'text-white/30'}`}
                         >
                           <span className="text-[10px] opacity-40 ml-3 inline-block font-mono">[{String(idx + 1).padStart(2, '0')}]</span>
                           {cat.label}
                         </button>
                       ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-8 lg:space-y-10 pt-10 border-t border-white/5">
            <div className="flex justify-end gap-8 text-white/40">
              <a href="#" className="hover:text-orange-600 transition-colors"><Instagram size={28}/></a>
              <a href="#" className="hover:text-orange-600 transition-colors"><Facebook size={28}/></a>
              <a href="#" className="hover:text-orange-600 transition-colors"><Twitter size={28}/></a>
            </div>
            <div className="text-right border-t border-white/10 pt-8 lg:pt-10">
              <div className="text-[10px] lg:text-[11px] font-black uppercase tracking-widest opacity-30 mb-2">Systems Operational_2050</div>
              <div className="text-[10px] lg:text-[11px] font-black italic opacity-20 uppercase tracking-tighter leading-relaxed">CARVO ISRAEL HQ // TEL AVIV SECTOR<br/>EMERGENCY RESPONSE UNIT</div>
            </div>
          </div>
        </div>
      </div>

      <HeroSection />
      
      <main className="relative z-10">
        <div className={`relative z-20 w-full py-6 lg:py-6 overflow-hidden border-y-2 lg:border-y-2 ${darkMode ? 'border-white/10 bg-black/40' : 'border-black/5 bg-white/40'}`}>
          <div className="flex items-center whitespace-nowrap animate-[marquee_40s_linear_infinite]">{[...Array(10)].map((_, i) => (<div key={i} className="flex items-center"><span className="text-xl lg:text-4xl font-black italic uppercase tracking-tighter text-orange-600 px-12 lg:px-24">משלוחים חינם לכל הארץ</span><span className="text-orange-600/30 text-2xl lg:text-5xl">•</span></div>))}</div>
        </div>

        <section id="showroom" className="relative py-16 lg:py-16 px-4 lg:px-20 max-w-[1600px] mx-auto">
          <div className="text-right mb-16 lg:mb-12 px-6 lg:px-12 flex items-end justify-between">
            <div className="text-[11px] lg:text-[12px] font-black uppercase text-orange-600 tracking-[0.6em] italic vertical-text hidden lg:block mb-4">CATALOGUE_2025</div>
            <h2 className="text-4xl lg:text-8xl font-black italic uppercase tracking-tighter leading-none">THE_SHOWROOM</h2>
          </div>
          
          {/* Mobile Carousel View */}
          <div className="relative lg:hidden mx-auto max-w-[90vw] md:max-w-lg">
            <div className="w-full h-[450px] md:h-[550px] overflow-hidden rounded-[35px] relative shadow-2xl touch-pan-y" onTouchStart={handleTouchStart} onTouchEnd={(e) => handleTouchEnd('products', e.changedTouches[0].clientX)}>
              <div className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ transform: `translateX(${activeProdIdx * 100}%)` }}>
                {isProductsLoading ? (
                  <div className="w-full shrink-0 h-full p-2"><CardSkeleton darkMode={darkMode} /></div>
                ) : products.map((p) => (
                  <div key={p.id} className="w-full h-full shrink-0 flex-none" dir="rtl">
                    <div onClick={() => !isSwiping && setSelectedProduct(p)} className={`h-full w-full flex flex-col overflow-hidden rounded-[35px] cursor-pointer group transition-all ${darkMode ? 'hyper-glass bg-white/[0.04] border-white/10' : 'bg-white border border-black/15 shadow-2xl'}`}>
                      <div className="aspect-[16/9] bg-black relative shrink-0 overflow-hidden"><img src={p.img} alt={p.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-transform duration-1000 group-hover:scale-110" />{!p.available && <div className="absolute inset-0 bg-black/60 flex items-center justify-center font-black italic text-xl text-red-500 uppercase tracking-widest">OUT_OF_STOCK</div>}</div>
                      <div className="flex-1 p-8 flex flex-col justify-between">
                          <div className="flex justify-between items-start gap-4 mb-4"><h3 className="text-xl md:text-2xl font-black italic uppercase leading-tight flex-1 truncate">{p.name}</h3><div className="text-xl md:text-3xl font-black italic text-orange-600 shrink-0">₪{p.price}</div></div>
                          <div className="h-[80px] mb-6 overflow-hidden"><p className="text-[12px] font-bold italic opacity-60 leading-relaxed line-clamp-4 uppercase">{p.specs.join('\n')}</p></div>
                          <button disabled={!p.available} onClick={(e) => { e.stopPropagation(); addToCart(p); }} className={`w-full py-5 rounded-xl font-black italic uppercase text-sm tracking-[0.2em] shadow-xl active:scale-95 transition-all ${p.available ? 'bg-orange-600 text-black hover:bg-orange-500 shadow-orange-600/20' : 'bg-white/10 text-white/40 cursor-not-allowed'}`}>{p.available ? 'הוסף לעגלה_' : 'זמנית לא במלאי'}</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {products.length > 1 && (
              <>
                <button onClick={() => activeProdIdx > 0 && setActiveProdIdx(p => p - 1)} className="absolute -right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-black text-white rounded-2xl border border-orange-600/40 flex items-center justify-center hover:bg-orange-600 hover:text-black transition-all active:scale-90 shadow-2xl"><ChevronRight size={24}/></button>
                <button onClick={() => activeProdIdx < products.length - 1 && setActiveProdIdx(p => p + 1)} className="absolute -left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-black text-white rounded-2xl border border-orange-600/40 flex items-center justify-center hover:bg-orange-600 hover:text-black transition-all active:scale-90 shadow-2xl"><ChevronLeft size={24}/></button>
              </>
            )}
          </div>

          {/* Desktop Grid View - Refined Proportions for Information Density */}
          <div className="hidden lg:grid grid-cols-3 gap-12 lg:gap-10">
            {isProductsLoading ? [1,2,3].map(i => <CardSkeleton key={i} darkMode={darkMode}/>) : products.map((p) => (
              <div key={p.id} onClick={() => setSelectedProduct(p)} className={`flex flex-col overflow-hidden rounded-[4rem] lg:rounded-[3rem] cursor-pointer group transition-all hover:-translate-y-2 hover:shadow-[0_20px_60px_rgba(0,0,0,0.3)] ${darkMode ? 'hyper-glass bg-white/[0.04] border-white/10' : 'bg-white border border-black/10 shadow-3xl'}`}>
                <div className="aspect-[1.8] bg-black relative shrink-0 overflow-hidden"><img src={p.img} alt={p.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-transform duration-1000 group-hover:scale-105" />{!p.available && <div className="absolute inset-0 bg-black/70 flex items-center justify-center font-black italic text-2xl text-red-500 uppercase tracking-[0.3em]">Sold Out</div>}</div>
                <div className="p-12 lg:p-10 flex flex-col justify-between flex-1">
                    <div className="flex justify-between items-start gap-6 mb-4"><h3 className="text-3xl lg:text-2xl font-black italic uppercase leading-none truncate flex-1">{p.name}</h3><div className="text-4xl lg:text-2xl font-black italic text-orange-600 shrink-0">₪{p.price}</div></div>
                    <div className="mb-6"><p className="text-[14px] lg:text-[14px] font-bold italic opacity-40 leading-relaxed uppercase line-clamp-3 border-r-2 border-orange-600/20 pr-4">{p.specs.join('\n')}</p></div>
                    <button disabled={!p.available} onClick={(e) => { e.stopPropagation(); addToCart(p); }} className={`w-full py-6 lg:py-5 rounded-2xl lg:rounded-xl font-black italic uppercase text-lg lg:text-sm tracking-[0.3em] shadow-xl active:scale-95 transition-all ${p.available ? 'bg-orange-600 text-black hover:bg-orange-500 shadow-orange-600/30' : 'bg-white/10 text-white/20 cursor-not-allowed'}`}>{p.available ? 'הוסף מוצר_' : 'לא זמין'}</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <RALBADSection />
        <CrisisProtocolSection />

        <section id="bundles" className="relative z-10 py-16 lg:py-16 px-4 lg:px-20 max-w-[1600px] mx-auto">
          <div className="text-center mb-24 lg:mb-12">
            <div className="text-[12px] lg:text-[14px] font-black uppercase text-orange-600 tracking-[0.6em] mb-6 lg:mb-4 italic flex items-center justify-center gap-4"><Layers size={24} /> ELITE_TACTICAL_PACKAGES</div>
            <h2 className="text-4xl lg:text-8xl font-black italic uppercase tracking-tighter leading-none">חבילות העלית לחיסכון</h2>
          </div>
          
          {/* Mobile Carousel View */}
          <div className="relative lg:hidden mx-auto max-w-[90vw] md:max-w-lg">
            <div className="w-full h-[500px] md:h-[600px] overflow-hidden rounded-[35px] relative shadow-2xl touch-pan-y" onTouchStart={handleTouchStart} onTouchEnd={(e) => handleTouchEnd('bundles', e.changedTouches[0].clientX)}>
              <div className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ transform: `translateX(${activeBundleIdx * 100}%)` }}>
                {isBundlesLoading ? (
                  <div className="w-full shrink-0 h-full p-2"><CardSkeleton darkMode={darkMode} /></div>
                ) : bundleProducts.map((bundle) => (
                  <div key={bundle.id} className="w-full h-full shrink-0 flex-none" dir="rtl">
                    <div onClick={() => !isSwiping && setSelectedProduct(bundle)} className={`relative h-full flex flex-col rounded-[35px] overflow-hidden transition-all group border-4 ${bundle.featured ? 'border-orange-600' : (darkMode ? 'border-white/10' : 'border-black/10')} ${darkMode ? 'bg-[#1a1a1a]' : 'bg-white shadow-2xl'}`}>
                      <div className="aspect-[16/9] bg-black relative shrink-0 overflow-hidden"><img src={bundle.img} alt={bundle.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-transform duration-1000 group-hover:scale-110" /></div>
                      <div className="p-8 flex flex-col justify-between flex-1 text-right">
                        <div className="flex flex-col flex-1">
                          <div className="flex justify-between items-start gap-4 mb-6"><h3 className="text-2xl font-black italic uppercase leading-none truncate">{bundle.name}</h3><div className="text-2xl font-black italic text-orange-600 shrink-0">₪{bundle.price}</div></div>
                          <div className="mb-10 overflow-hidden"><p className="text-[12px] font-bold italic opacity-60 leading-relaxed uppercase">{bundle.specs.join('\n')}</p></div>
                        </div>
                        <button disabled={!bundle.available} onClick={(e) => { e.stopPropagation(); addToCart(bundle); }} className={`w-full py-5 font-black italic uppercase text-sm tracking-widest rounded-xl transition-all shadow-xl ${bundle.available ? 'bg-orange-600 text-black hover:bg-orange-500 shadow-orange-600/20' : 'bg-white/10 text-white/20 cursor-not-allowed'}`}>{bundle.available ? 'הזמן עכשיו_' : 'אזל מהמלאי'}</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {bundleProducts.length > 1 && (
              <>
                <button onClick={() => activeBundleIdx > 0 && setActiveBundleIdx(p => p - 1)} className="absolute -right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-black text-white rounded-2xl border border-orange-600/40 flex items-center justify-center hover:bg-orange-600 hover:text-black transition-all active:scale-90 shadow-2xl"><ChevronRight size={24}/></button>
                <button onClick={() => activeBundleIdx < bundleProducts.length - 1 && setActiveBundleIdx(p => p + 1)} className="absolute -left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-black text-white rounded-2xl border border-orange-600/40 flex items-center justify-center hover:bg-orange-600 hover:text-black transition-all active:scale-90 shadow-2xl"><ChevronLeft size={24}/></button>
              </>
            )}
          </div>

          {/* Desktop Grid View - Tighter for Information Density */}
          <div className="hidden lg:grid grid-cols-2 gap-20 lg:gap-16">
            {isBundlesLoading ? [1,2].map(i => <CardSkeleton key={i} darkMode={darkMode}/>) : bundleProducts.map((bundle) => (
              <div key={bundle.id} onClick={() => setSelectedProduct(bundle)} className={`relative flex flex-col rounded-[5rem] lg:rounded-[3rem] overflow-hidden transition-all group border-[12px] lg:border-[8px] hover:scale-[1.01] ${bundle.featured ? 'border-orange-600' : (darkMode ? 'border-white/10' : 'border-black/10')} ${darkMode ? 'bg-[#1a1a1a]' : 'bg-white shadow-[0_30px_60px_rgba(0,0,0,0.1)]'}`}>
                <div className="aspect-[2.2] bg-black relative shrink-0 overflow-hidden"><img src={bundle.img} alt={bundle.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-transform duration-1000 group-hover:scale-105" /></div>
                <div className="p-16 lg:p-12 flex flex-col justify-between flex-1 text-right">
                  <div className="flex flex-col flex-1 mb-12 lg:mb-6">
                    <div className="flex justify-between items-start gap-8 lg:gap-4 mb-10 lg:mb-4"><h3 className="text-4xl lg:text-4xl font-black italic uppercase leading-none truncate flex-1">{bundle.name}</h3><div className="text-5xl lg:text-4xl font-black italic text-orange-600 shrink-0">₪{bundle.price}</div></div>
                    <div className="mb-12 lg:mb-6"><p className="text-[16px] lg:text-[16px] font-bold italic opacity-40 leading-relaxed uppercase line-clamp-3 border-r-4 border-orange-600/20 pr-10 lg:pr-6">{bundle.specs.join('\n')}</p></div>
                  </div>
                  <button disabled={!bundle.available} onClick={(e) => { e.stopPropagation(); addToCart(bundle); }} className={`w-full py-8 lg:py-6 font-black italic uppercase text-2xl lg:text-xl tracking-[0.4em] rounded-[2.5rem] lg:rounded-[1.5rem] transition-all shadow-2xl ${bundle.available ? 'bg-orange-600 text-black hover:bg-orange-500 shadow-orange-600/40' : 'bg-white/10 text-white/20 cursor-not-allowed'}`}>{bundle.available ? 'הוסף חבילה_' : 'אזל מהמלאי'}</button>
                </div>
                {bundle.featured && <div className="absolute top-10 left-10 lg:top-6 lg:left-6 bg-orange-600 text-black px-10 py-4 lg:px-6 lg:py-2 rounded-full font-black italic text-sm lg:text-xs tracking-[0.3em] uppercase animate-pulse shadow-2xl">Must Have</div>}
              </div>
            ))}
          </div>
        </section>

        <section id="faq" className="relative z-10 py-20 lg:py-20 px-6 max-w-6xl mx-auto text-right">
          <h2 className="text-4xl lg:text-8xl font-black italic uppercase tracking-tighter mb-16 lg:mb-12">שאלות נפוצות <span className="text-orange-600">.FAQ</span></h2>
          <div className="space-y-8 lg:space-y-6">
            {[
              { q: "1. למה לבחור ב-CARVO?", a: "אנחנו כאן כדי לשדרג את תרבות הנהיגה בישראל ולמנוע אסונות בעזרת מוצרים חכמים וחדשניים." },
              { q: "2. האם השימוש במוצרים מצריך ידע טכני?", a: "בכלל לא. כל הכלים באתר נבחרו כדי לספק פתרון מקצועי במינימום מאמץ, עם הוראות ברורות בעברית." },
              { q: "3. מהם זמני ועלויות המשלוח?", a: "משלוח חינם לכל ההזמנות. זמן אספקה: 5–12 ימי עסקים. ייתכנו עיכובים חריגים עקב מצב ביטחוני או תנאי מזג אוויר חריגים, אנו פועלים עם חברת משלוחים מהירה ועושים כל מאמץ לספק את ההזמנה בזמן הקצר ביותר." },
              { q: "4. מה זה Carvo AI ואיך הוא עובד?", a: "Carvo AI הוא בוט חכם הזמין 24/7, שנועד לתת הכוונה מיידית במצבי חירום ברכב. הוא אומן במיוחד למקרים שכיחים של תקיעות או תקלות, מכיר את כל כלי החירום של Carvo, ומדריך את המשתמש בצורה ברורה ובטוחה כיצד להשתמש בהם בהתאם לסוג הרכב ולבעיה." },
              { q: "5. האם הערכה באמת עוזרת במצבי חירום?", a: "חד משמעית. הכלים שלנו מיועדים למנוע את המצב שבו אתה נשאר חסר אונים בשולי הדרך. השקעה אחת קטנה היום מונעת נזק כלכלי וסיכון חיים מחר." }
            ].map((faq, i) => (
              <div key={i} className={`rounded-[3rem] lg:rounded-[2rem] border-2 overflow-hidden transition-all hover:border-orange-600/60 ${darkMode ? 'hyper-glass border-white/10' : 'bg-white border-black/10 shadow-2xl'}`}>
                <details className="group">
                  <summary className="w-full p-10 lg:p-10 flex items-center justify-between text-right cursor-pointer list-none"><ChevronDown className="shrink-0 text-orange-600 transition-transform group-open:rotate-180" size={36} /><span className="text-2xl lg:text-3xl font-black italic tracking-tighter">{faq.q}</span></summary>
                  <div className="p-10 lg:p-10 pt-0 border-t border-white/5 mt-4"><p className={`font-bold italic leading-relaxed text-lg lg:text-xl opacity-70 ${darkMode ? 'text-white' : 'text-black'}`}>{faq.a}</p></div>
                </details>
              </div>
            ))}
          </div>
        </section>

        <FloatingBottomBar darkMode={darkMode} onOpenInfo={setInfoModalType} />
      </main>

      <footer className={`py-20 lg:py-20 px-10 text-center border-t-2 ${darkMode ? 'border-white/10 bg-[#404040]' : 'border-black/15 bg-[#cccccc]'}`}>
        <div className="mb-16 lg:mb-16 opacity-20 flex justify-center scale-75 md:scale-100 lg:scale-125"><CarvoLogo size="massive" /></div>
        <PaymentIconsFooter darkMode={darkMode} />
        <div className="text-[10px] lg:text-[12px] font-black uppercase opacity-30 tracking-[0.8em] mt-16 lg:mt-10">CARVO_SYSTEMS_HOLDING // {STORE_CONFIG.year}</div>
      </footer>
      
      <SafetyAssistant darkMode={darkMode} />
      <div className="z-[200] relative">
        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} items={cart} onUpdateQuantity={(id, delta) => setCart(prev => prev.map(i => i.productId === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))} onRemove={id => setCart(prev => prev.filter(i => i.productId !== id))} darkMode={darkMode} />
        <ProductModal product={selectedProduct} isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)} onAddToCart={addToCart} darkMode={darkMode} />
        <InfoModal type={infoModalType} isOpen={!!infoModalType} onClose={() => setInfoModalType(null)} darkMode={darkMode} />
        <CookieBanner darkMode={darkMode} onOpenPrivacy={() => setInfoModalType('privacy')} />
      </div>
      <Analytics />
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(50%); } }
        .animate-[marquee_40s_linear_infinite] { animation: marquee 40s linear infinite; width: fit-content; }
        .vertical-text { writing-mode: vertical-rl; transform: rotate(180deg); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
};
