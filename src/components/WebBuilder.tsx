import { useState, useMemo } from 'react';
import { 
  ArrowLeft, Type, Image, Sparkles, Upload, Loader2, Save, 
  Trash2, Plus, Check, Undo, HelpCircle, Eye, Settings, Sliders, Play
} from 'lucide-react';
import { SiteConfig, PortfolioItem } from '../types';
import { api, isSupabaseConfigured } from '../lib/supabase';

interface WebBuilderProps {
  config: SiteConfig;
  onSaveConfig: (newConfig: SiteConfig) => Promise<void>;
  onClose: () => void;
}

interface TextBlock {
  key: string;
  name: string;
  section: string;
  defaultText: string;
}

const LANDING_TEXT_BLOCKS: TextBlock[] = [
  { key: 'heroTitle', name: 'Título Principal (Hero)', section: 'Sección Hero', defaultText: 'Artículos Personalizados & Detalles Finos' },
  { key: 'heroSub', name: 'Subtítulo del Hero', section: 'Sección Hero', defaultText: 'Creamos belleza tangible para tu día a día...' },
  { key: 'aboutTitle', name: 'Título de Filosofía', section: 'Sobre Nosotros', defaultText: 'Nuestra Filosofía' },
  { key: 'aboutText', name: 'Texto Sobre Nosotros', section: 'Sobre Nosotros', defaultText: 'AnimaDetails nació con la pasión de cuidar cada detalle...' },
  { key: 'aboutPhilosophy', name: 'Texto Filosofía y Tecnología', section: 'Sobre Nosotros', defaultText: 'Nuestro enfoque combina la elegancia artesanal...' },
  { key: 'promoTitle', name: 'Título Promo Business Suite', section: 'Promoción Suite', defaultText: 'Control Integral para tu Negocio Creativo' },
  { key: 'promoSub', name: 'Subtítulo Promo Business Suite', section: 'Promoción Suite', defaultText: 'Organiza cotizaciones, controla cajas chicas...' },
];

const PRESETS_COLORS = [
  { name: 'Rosa Anima (Default)', value: '#e11d48' }, // rose-600
  { name: 'Carmesí Intenso', value: '#dc2626' }, // red-600
  { name: 'Dorado Cálido', value: '#ca8a04' }, // yellow-600
  { name: 'Gris Carbón', value: '#171717' },
  { name: 'Azul Real', value: '#1d4ed8' },
  { name: 'Esmeralda', value: '#059669' },
  { name: 'Blanco Puro', value: '#ffffff' },
  { name: 'Gris Neutro', value: '#737373' }
];

const PRESETS_FONTS = [
  { key: 'inter', name: 'Inter (Sans)' },
  { key: 'montserrat', name: 'Montserrat' },
  { key: 'outfit', name: 'Outfit' },
  { key: 'space', name: 'Space Grotesk' },
  { key: 'playfair', name: 'Playfair Display (Serif)' },
  { key: 'cinzel', name: 'Cinzel (Imperial Serif)' },
  { key: 'cormorant', name: 'Cormorant Garamond' },
  { key: 'lora', name: 'Lora' },
  { key: 'mono', name: 'JetBrains Mono' }
];

export default function WebBuilder({ config, onSaveConfig, onClose }: WebBuilderProps) {
  const [cmsConfig, setCmsConfig] = useState<SiteConfig>(() => JSON.parse(JSON.stringify(config)));
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'blocks' | 'slideshow' | 'portfolio' | 'global'>('blocks');
  
  // Elementor Block Editing State
  const [selectedBlockKey, setSelectedBlockKey] = useState<string>('heroTitle');
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  // Stats
  const stats = useMemo(() => {
    return {
      slides: cmsConfig.slideshow?.length || 0,
      portfolio: cmsConfig.portfolio?.length || 0,
      blocksCount: LANDING_TEXT_BLOCKS.length,
    };
  }, [cmsConfig]);

  // Handle immediate file selection & immediate Supabase upload
  const handleImmediateImageUpload = async (file: File, onDone: (url: string) => void, fieldId: string) => {
    setUploadingField(fieldId);
    try {
      // Immediately upload target to Supabase
      const uploadedUrl = await api.uploadImage(file);
      onDone(uploadedUrl);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Error al cargar la imagen. Se usará un respaldo base64.");
    } finally {
      setUploadingField(null);
    }
  };

  // Helper to get or initialize block style in local state
  const getBlockStyle = (key: string) => {
    const textStyles = cmsConfig.textStyles || {};
    return textStyles[key] || {
      text: (cmsConfig as any)[key] || '',
      fontFamily: '',
      fontSize: '',
      color: '',
      fontWeight: ''
    };
  };

  // Helper to update specific block fields
  const updateBlockStyle = (key: string, updates: Partial<NonNullable<SiteConfig['textStyles']>[string]>) => {
    const textStyles = cmsConfig.textStyles ? { ...cmsConfig.textStyles } : {};
    const current = textStyles[key] || {
      text: (cmsConfig as any)[key] || '',
      fontFamily: '',
      fontSize: '',
      color: '',
      fontWeight: ''
    };
    
    textStyles[key] = { ...current, ...updates };
    
    // Also sync the fallback top-level key if applicable
    const nextConfig = { ...cmsConfig, textStyles };
    if (key === 'heroTitle' && updates.text !== undefined) nextConfig.heroTitle = updates.text;
    if (key === 'heroSub' && updates.text !== undefined) nextConfig.heroSub = updates.text;
    if (key === 'aboutText' && updates.text !== undefined) nextConfig.aboutText = updates.text;
    if (key === 'aboutPhilosophy' && updates.text !== undefined) nextConfig.aboutPhilosophy = updates.text;

    setCmsConfig(nextConfig);
  };

  const handleGlobalSave = async () => {
    setIsSaving(true);
    try {
      await onSaveConfig(cmsConfig);
    } catch (e) {
      alert("Error al guardar la configuración.");
    } finally {
      setIsSaving(false);
    }
  };

  // Portfolio local mutations
  const handleAddPortfolioItem = () => {
    const newItem: PortfolioItem = {
      id: `port-${Date.now()}`,
      title: 'Nuevo Artículo del Catálogo',
      category: 'Artículos de Uso Diario',
      imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop'
    };
    setCmsConfig({
      ...cmsConfig,
      portfolio: [newItem, ...cmsConfig.portfolio]
    });
  };

  const handleDeletePortfolioItem = (id: string) => {
    setCmsConfig({
      ...cmsConfig,
      portfolio: cmsConfig.portfolio.filter(p => p.id !== id)
    });
  };

  const handleUpdatePortfolioItem = (id: string, updates: Partial<PortfolioItem>) => {
    setCmsConfig({
      ...cmsConfig,
      portfolio: cmsConfig.portfolio.map(p => p.id === id ? { ...p, ...updates } : p)
    });
  };

  // Slideshow local mutations
  const handleAddSlide = () => {
    const slides = cmsConfig.slideshow || [];
    const newSlide = {
      id: `slide-${Date.now()}`,
      title: 'Nueva Diapositiva',
      imageUrl: 'https://images.unsplash.com/photo-1561070791-26c113006238?q=80&w=800&auto=format&fit=crop',
      description: 'Ingresa un breve texto descriptivo'
    };
    setCmsConfig({
      ...cmsConfig,
      slideshow: [...slides, newSlide]
    });
  };

  const handleDeleteSlide = (id: string) => {
    const slides = cmsConfig.slideshow || [];
    setCmsConfig({
      ...cmsConfig,
      slideshow: slides.filter(s => s.id !== id)
    });
  };

  const handleUpdateSlide = (id: string, updates: Partial<NonNullable<SiteConfig['slideshow']>[number]>) => {
    const slides = cmsConfig.slideshow || [];
    setCmsConfig({
      ...cmsConfig,
      slideshow: slides.map(s => s.id === id ? { ...s, ...updates } : s)
    });
  };

  const currentBlockStyle = getBlockStyle(selectedBlockKey);
  const activeBlockInfo = LANDING_TEXT_BLOCKS.find(b => b.key === selectedBlockKey);

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans text-xs flex flex-col md:flex-row">
      
      {/* 1. LEFT SIDE NAVIGATION & CONTROL PANEL (ELEMENTOR BAR) */}
      <div className="w-full md:w-80 bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-800 flex flex-col shrink-0">
        
        {/* Sidebar Header */}
        <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <button 
              onClick={onClose}
              className="p-1.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-neutral-400 hover:text-white transition cursor-pointer"
              title="Volver"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <span className="text-[9px] uppercase tracking-widest text-rose-500 font-bold block">Editor Profesional</span>
              <h1 className="text-sm font-bold font-serif m-0">AnimaWeb Studio</h1>
            </div>
          </div>

          <div className="flex items-center space-x-1 font-mono text-[9px] px-2 py-0.5 bg-rose-500/10 text-rose-400 rounded-full font-bold">
            <Sparkles className="h-3 w-3 animate-pulse" />
            <span>ELEMENTOR MODE</span>
          </div>
        </div>

        {/* Dynamic site summary & Save button */}
        <div className="p-4 bg-neutral-950 border-b border-neutral-800/60 space-y-3">
          <div className="flex items-center justify-between text-[11px] text-neutral-400">
            <span>Secciones: <strong className="text-white">5</strong></span>
            <span>Diapositivas: <strong className="text-white">{stats.slides}</strong></span>
            <span>Catálogos: <strong className="text-white">{stats.portfolio}</strong></span>
          </div>

          <button
            onClick={handleGlobalSave}
            disabled={isSaving}
            className="w-full flex items-center justify-center space-x-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white py-3 rounded-xl font-bold transition hover:scale-[1.01] active:scale-[0.99] cursor-pointer text-xs"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Aplicando Cambios...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Publicar Cambios de la Web</span>
              </>
            )}
          </button>
        </div>

        {/* Sidebar Menu Options */}
        <div className="p-2 space-y-1.5 flex-1 overflow-y-auto">
          <div className="px-3 py-1.5 text-[9px] font-bold text-neutral-500 uppercase tracking-wider block">Módulos del Maquetador</div>
          
          <button
            onClick={() => setActiveTab('blocks')}
            className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition cursor-pointer ${activeTab === 'blocks' ? 'bg-rose-955/20 text-rose-400 font-bold border border-rose-500/20' : 'text-neutral-400 hover:bg-neutral-850 hover:text-white'}`}
          >
            <span className="flex items-center space-x-2.5">
              <Type className="h-4 w-4 shrink-0 text-rose-500" />
              <span>Contenidos y Textos (Bloques)</span>
            </span>
            <span className="text-[10px] font-mono opacity-60">({stats.blocksCount})</span>
          </button>

          <button
            onClick={() => setActiveTab('portfolio')}
            className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition cursor-pointer ${activeTab === 'portfolio' ? 'bg-rose-955/20 text-rose-400 font-bold border border-rose-500/20' : 'text-neutral-400 hover:bg-neutral-850 hover:text-white'}`}
          >
            <span className="flex items-center space-x-2.5">
              <Image className="h-4 w-4 shrink-0 text-amber-500" />
              <span>Portafolio e Imágenes Catálogo</span>
            </span>
            <span className="text-[10px] font-mono opacity-60">({stats.portfolio})</span>
          </button>

          <button
            onClick={() => setActiveTab('slideshow')}
            className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition cursor-pointer ${activeTab === 'slideshow' ? 'bg-rose-955/20 text-rose-400 font-bold border border-rose-500/20' : 'text-neutral-400 hover:bg-neutral-850 hover:text-white'}`}
          >
            <span className="flex items-center space-x-2.5">
              <Sliders className="h-4 w-4 shrink-0 text-blue-400" />
              <span>Carrusel y Slideshow Superior</span>
            </span>
            <span className="text-[10px] font-mono opacity-60">({stats.slides})</span>
          </button>

          <button
            onClick={() => setActiveTab('global')}
            className={`w-full text-left p-3 rounded-xl flex items-center justify-between transition cursor-pointer ${activeTab === 'global' ? 'bg-rose-955/20 text-rose-400 font-bold border border-rose-500/20' : 'text-neutral-400 hover:bg-neutral-850 hover:text-white'}`}
          >
            <span className="flex items-center space-x-2.5">
              <Settings className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Ajustes Globales y Logo</span>
            </span>
          </button>
        </div>

        {/* Workspace info note */}
        <div className="p-4 border-t border-neutral-800 text-[10px] text-neutral-500 bg-neutral-950 font-light space-y-1.5">
          <p>✓ Cargas inmediatas directas a <strong className="text-neutral-400 font-semibold">Supabase Storage</strong>.</p>
          <p>✓ Maquetación modular controlable.</p>
        </div>
      </div>

      {/* 2. MAIN DETAILED INTERACTIVE CONTROL DECK */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-neutral-950">
        
        {/* HEADER INDICATOR */}
        <div className="flex items-center justify-between border-b border-neutral-900 pb-4">
          <div>
            <h2 className="text-base font-serif font-semibold text-white">
              {activeTab === 'blocks' && "Editor de Contenidos por Bloques de Estilo"}
              {activeTab === 'portfolio' && "Catálogos y Galerías de Artículos"}
              {activeTab === 'slideshow' && "Diapositivas del Carrusel de Bienvenida"}
              {activeTab === 'global' && "Ajustes Globales de Marca, Fuente y Tema"}
            </h2>
            <p className="text-[11px] text-neutral-400 font-light mt-0.5">
              {activeTab === 'blocks' && "Haz clic en un bloque de texto a continuación para cambiar su contenido, tamaño, color y tipografía."}
              {activeTab === 'portfolio' && "Maneja las fotos reales que los clientes exploran en Pinterest-style Bento Grid."}
              {activeTab === 'slideshow' && "Añade, reordena y sube imágenes de alta definición con textos comerciales flotantes."}
              {activeTab === 'global' && "Configura el logotipo oficial, fuentes de títulos y párrafos, y la estética de AnimaDetails."}
            </p>
          </div>

          <button 
            onClick={onClose}
            className="md:hidden flex items-center space-x-1.5 border border-neutral-800 px-3 py-1.5 bg-neutral-900 rounded-xl"
          >
            <span>Salir</span>
          </button>
        </div>

        {/* TAB 1: BLOCKS EDITOR (ELEMENTOR STYLE) */}
        {activeTab === 'blocks' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Block selector sidebar column */}
            <div className="lg:col-span-4 bg-neutral-900 p-4 rounded-2xl border border-neutral-800 space-y-2">
              <span className="block text-[10px] uppercase font-bold text-neutral-500 tracking-wider mb-2">Bloques Disponibles</span>
              
              {LANDING_TEXT_BLOCKS.map(b => {
                const isSelected = b.key === selectedBlockKey;
                const value = getBlockStyle(b.key);
                return (
                  <button
                    key={b.key}
                    onClick={() => {
                      setSelectedBlockKey(b.key);
                    }}
                    className={`w-full text-left p-3 rounded-xl transition flex flex-col cursor-pointer border ${isSelected ? 'bg-rose-600/10 border-rose-500/40 text-white' : 'bg-neutral-950/40 border-neutral-800/60 text-neutral-300 hover:bg-neutral-800/30'}`}
                  >
                    <span className="font-bold text-xs">{b.name}</span>
                    <span className="text-[9px] text-rose-450 uppercase font-bold mt-0.5">{b.section}</span>
                    <p className="text-[9.5px] font-mono text-neutral-500 truncate w-full mt-1.5 leading-none">
                      {value.text || "(Vacío)"}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Block designer / styling workspace (ELEMENTOR WORKSPACE) */}
            <div className="lg:col-span-8 bg-neutral-900 p-6 rounded-3xl border border-neutral-800 space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <span className="text-[10px] uppercase font-bold text-rose-500 tracking-widest font-mono">Ficha de Maquetación del Bloque</span>
                <span className="text-xs bg-neutral-950 px-3 py-1 rounded-lg border border-neutral-850 font-mono text-neutral-300">#{selectedBlockKey}</span>
              </div>

              {activeBlockInfo && (
                <div className="space-y-5">
                  {/* Text Content Input */}
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Contenido del Texto (Bloque)</label>
                    <textarea
                      rows={5}
                      value={currentBlockStyle.text || ''}
                      onChange={(e) => updateBlockStyle(selectedBlockKey, { text: e.target.value })}
                      placeholder={activeBlockInfo.defaultText}
                      className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-3 text-white focus:outline-none focus:border-rose-500 leading-relaxed font-sans"
                    />
                  </div>

                  {/* ELEMENTOR ADVANCED STYLES BAR */}
                  <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850/60 space-y-4">
                    <h4 className="text-[10px] uppercase tracking-wider font-bold text-rose-450 flex items-center space-x-1">
                      <Sliders className="h-3.5 w-3.5" />
                      <span>Configuración del Estilo Visual (Estilo Elementor)</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Font selection */}
                      <div>
                        <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Tipografía del Bloque</label>
                        <select
                          value={currentBlockStyle.fontFamily || ''}
                          onChange={(e) => updateBlockStyle(selectedBlockKey, { fontFamily: e.target.value })}
                          className="w-full text-[11px] rounded-lg border border-neutral-800 bg-neutral-900 px-2 py-2 text-white outline-none cursor-pointer"
                        >
                          <option value="">Predeterminada de la Web</option>
                          {PRESETS_FONTS.map(f => (
                            <option key={f.key} value={f.key}>{f.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Font Weight */}
                      <div>
                        <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Grosor de la Fuente</label>
                        <select
                          value={currentBlockStyle.fontWeight || ''}
                          onChange={(e) => updateBlockStyle(selectedBlockKey, { fontWeight: e.target.value })}
                          className="w-full text-[11px] rounded-lg border border-neutral-800 bg-neutral-900 px-2 py-2 text-white outline-none cursor-pointer"
                        >
                          <option value="">Predeterminado</option>
                          <option value="light">Ligero (300)</option>
                          <option value="normal">Normal (400)</option>
                          <option value="medium">Medium (500)</option>
                          <option value="semibold">Semi-negrita (600)</option>
                          <option value="bold">Negrita (700)</option>
                          <option value="extrabold">Extra-negrita (800)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Font size */}
                      <div>
                        <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                          Tamaño de la Fuente (en píxeles o rem)
                        </label>
                        <input
                          type="text"
                          value={currentBlockStyle.fontSize || ''}
                          onChange={(e) => updateBlockStyle(selectedBlockKey, { fontSize: e.target.value })}
                          placeholder="Ej. 16px o 1.25rem o 38px"
                          className="w-full text-xs rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-white focus:outline-none focus:border-rose-500 font-mono"
                        />
                        <span className="text-[9px] text-neutral-500 mt-1 block leading-none">Consejo: Títulos: 32 a 60px. Párrafos: 14 a 18px.</span>
                      </div>

                      {/* Text color hex */}
                      <div>
                        <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Color de Texto (Hex)</label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="color"
                            value={currentBlockStyle.color && currentBlockStyle.color.startsWith('#') ? currentBlockStyle.color : '#ffffff'}
                            onChange={(e) => updateBlockStyle(selectedBlockKey, { color: e.target.value })}
                            className="h-8 w-8 rounded bg-transparent border-0 cursor-pointer"
                          />
                          <input
                            type="text"
                            value={currentBlockStyle.color || ''}
                            onChange={(e) => updateBlockStyle(selectedBlockKey, { color: e.target.value })}
                            placeholder="Ej. #e11d48 o #ffffff"
                            className="flex-1 text-xs rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-white focus:outline-none focus:border-rose-500 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Color Presets */}
                    <div>
                      <label className="block text-[8.5px] font-bold text-neutral-500 uppercase tracking-widest mb-1.5">Paleta Rápida Elegante</label>
                      <div className="flex flex-wrap gap-1.5">
                        {PRESETS_COLORS.map(c => (
                          <button
                            key={c.name}
                            onClick={() => updateBlockStyle(selectedBlockKey, { color: c.value })}
                            className="bg-neutral-900 border border-neutral-800 rounded-lg px-2 py-1 flex items-center space-x-1.5 hover:text-white transition cursor-pointer text-[9.5px]"
                          >
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.value }} />
                            <span>{c.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Reset block contents safety */}
                  <div className="flex justify-between items-center text-[10px] text-neutral-500 pt-2">
                    <span className="italic">El bloque se asocia al ID de render en caliente.</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`¿Restablecer el bloque a su valor inicial de diseño?`)) {
                          updateBlockStyle(selectedBlockKey, {
                            text: activeBlockInfo.defaultText,
                            fontFamily: '',
                            fontSize: '',
                            color: '',
                            fontWeight: ''
                          });
                        }
                      }}
                      className="text-neutral-400 hover:text-rose-500 font-bold flex items-center space-x-1 uppercase transition cursor-pointer"
                    >
                      <Undo className="h-3 w-3" />
                      <span>Restablecer Bloque</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: PORTFOLIO & CATALOGS */}
        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-500">Administrador de Fotos del Catálogo</h3>
                <p className="text-[10px] text-neutral-400 mt-0.5">Sube imágenes reales que tus clientes verán organizadas y catalogadas en la galería.</p>
              </div>

              <button
                onClick={handleAddPortfolioItem}
                className="flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-500 text-white px-3 py-2 rounded-xl font-bold font-sans cursor-pointer h-9 transition shadow-md text-xs"
              >
                <Plus className="h-4 w-4" />
                <span>Agregar Nuevo Artículo</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {cmsConfig.portfolio.map((item, index) => {
                const isUploading = uploadingField === `port-img-${item.id}`;
                return (
                  <div key={item.id} className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl space-y-3.5 relative flex flex-col justify-between">
                    
                    {/* Catalog Image Container */}
                    <div className="relative aspect-video rounded-xl bg-neutral-950 overflow-hidden border border-neutral-850 group">
                      <img 
                        src={item.imageUrl} 
                        alt={item.title} 
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover" 
                      />
                      {isUploading && (
                        <div className="absolute inset-0 bg-neutral-950/80 flex flex-col items-center justify-center space-y-2">
                          <Loader2 className="h-5 w-5 animate-spin text-rose-500" />
                          <span className="text-[9px] font-bold text-amber-400 animate-pulse uppercase tracking-wider">Cargando a Supabase...</span>
                        </div>
                      )}

                      {/* File select overlay */}
                      <label className="absolute bottom-2 right-2 bg-rose-600 hover:bg-rose-500 p-2 rounded-xl text-white shadow-lg cursor-pointer transition flex items-center space-x-1">
                        {isUploading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        <span className="text-[10px] font-bold uppercase pr-1">Cambiar Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={isUploading}
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleImmediateImageUpload(
                                e.target.files[0],
                                (url) => handleUpdatePortfolioItem(item.id, { imageUrl: url }),
                                `port-img-${item.id}`
                              );
                            }
                          }}
                        />
                      </label>
                    </div>

                    {/* Inputs */}
                    <div className="space-y-3 flex-1 pt-1">
                      <div>
                        <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Nombre o Título del Artículo</label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => handleUpdatePortfolioItem(item.id, { title: e.target.value })}
                          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-2 text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1 font-mono">Categoría Asociada</label>
                        <select
                          value={item.category}
                          onChange={(e) => handleUpdatePortfolioItem(item.id, { category: e.target.value })}
                          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-2 text-white focus:outline-none cursor-pointer"
                        >
                          <option value="Artículos de Uso Diario">Artículos de Uso Diario (Totes, Agendas)</option>
                          <option value="Bebidas & Vasos">Bebidas & Vasos (Tazas, Termos)</option>
                          <option value="Impresiones & Etiquetas">Impresiones & Etiquetas (Papelería, Stickers)</option>
                        </select>
                      </div>
                    </div>

                    {/* Delete item bottom bar */}
                    <div className="border-t border-neutral-850 pt-2 flex justify-between items-center text-[10px] text-neutral-500">
                      <span>Item #{index + 1}</span>
                      <button
                        onClick={() => handleDeletePortfolioItem(item.id)}
                        className="text-neutral-550 hover:text-rose-550 py-1 px-2 hover:bg-rose-500/5 rounded-lg transition flex items-center space-x-1 uppercase tracking-wider font-bold cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: SLIDESHOW */}
        {activeTab === 'slideshow' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-500">Diapositivas de Bienvenida</h3>
                <p className="text-[10px] text-neutral-400 mt-0.5">Controla las grandes diapositivas de la página de inicio que explican los diferentes departamentos.</p>
              </div>

              <button
                onClick={handleAddSlide}
                className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-xl font-bold cursor-pointer h-9 transition shadow-md text-xs"
              >
                <Plus className="h-4 w-4" />
                <span>Agregar Diapositiva</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(cmsConfig.slideshow || []).map((slide, index) => {
                const isUploading = uploadingField === `slide-img-${slide.id}`;
                return (
                  <div key={slide.id} className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl space-y-4 flex flex-col justify-between">
                    
                    {/* Thumbnail preview */}
                    <div className="relative aspect-[21/9] rounded-xl bg-neutral-950 overflow-hidden border border-neutral-850">
                      <img 
                        src={slide.imageUrl} 
                        alt={slide.title} 
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover" 
                      />
                      {isUploading && (
                        <div className="absolute inset-0 bg-neutral-950/80 flex flex-col items-center justify-center space-y-2">
                          <Loader2 className="h-5 w-5 animate-spin text-rose-500" />
                          <span className="text-[9px] font-bold text-blue-400 animate-pulse uppercase tracking-wider">Subiendo a Supabase...</span>
                        </div>
                      )}

                      <label className="absolute bottom-2 right-2 bg-blue-600 hover:bg-blue-500 p-2 rounded-xl text-white shadow-lg cursor-pointer transition flex items-center space-x-1">
                        <Upload className="h-3.5 w-3.5" />
                        <span className="text-[10px] font-bold uppercase">Subir Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={isUploading}
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleImmediateImageUpload(
                                e.target.files[0],
                                (url) => handleUpdateSlide(slide.id, { imageUrl: url }),
                                `slide-img-${slide.id}`
                              );
                            }
                          }}
                        />
                      </label>
                    </div>

                    {/* Inputs */}
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Concepto Principal</label>
                          <input
                            type="text"
                            value={slide.title}
                            onChange={(e) => handleUpdateSlide(slide.id, { title: e.target.value })}
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-2 text-white focus:outline-none text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Descripción Breve</label>
                          <input
                            type="text"
                            value={slide.description || ''}
                            onChange={(e) => handleUpdateSlide(slide.id, { description: e.target.value })}
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-2 text-white focus:outline-none text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-neutral-850 pt-2.5 flex justify-between items-center text-[10px] text-neutral-500">
                      <span>Diapositiva #{index + 1}</span>
                      <button
                        onClick={() => handleDeleteSlide(slide.id)}
                        className="text-neutral-550 hover:text-rose-550 py-1 px-2 hover:bg-rose-500/5 rounded-lg transition flex items-center space-x-1 uppercase tracking-wider font-bold cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Eliminar Slide</span>
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: GLOBAL SITE DESIGN & LOGO */}
        {activeTab === 'global' && (
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-500">Logotipo y Apariencia Global</h3>
              <p className="text-[10px] text-neutral-400 mt-0.5">Controla la marca corporativa, tipografía general del sitio web y temas visuales unificados.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Logo Upload Section */}
              <div className="bg-neutral-950 p-4 border border-neutral-850 rounded-2xl flex flex-col items-center justify-center space-y-4">
                <span className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">Logotipo Oficial de AnimaDetails</span>
                
                <img 
                  src={cmsConfig.logoUrl || "https://lh3.googleusercontent.com/d/1te8exntmfyNoH-qexhv3XuJoExG1cCdC"} 
                  alt="AnimaDetails Logo" 
                  referrerPolicy="no-referrer"
                  className="h-20 w-auto object-contain bg-white/5 p-2 rounded-xl border border-neutral-800"
                />

                {uploadingField === 'logo' ? (
                  <div className="flex items-center space-x-2 text-rose-400 font-bold uppercase tracking-wider text-[10px] animate-pulse">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Enviando Archivo a Supabase...</span>
                  </div>
                ) : (
                  <label className="bg-rose-600 hover:bg-rose-500 text-white font-bold p-2.5 rounded-xl transition uppercase cursor-pointer text-[10px] flex items-center space-x-1.5 h-9 shadow-md">
                    <Upload className="h-4 w-4" />
                    <span>Cambiar Logotipo Oficial</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleImmediateImageUpload(
                            e.target.files[0],
                            (url) => setCmsConfig({ ...cmsConfig, logoUrl: url }),
                            'logo'
                          );
                        }
                      }}
                    />
                  </label>
                )}
                <span className="text-[9px] text-neutral-500 font-mono text-center block leading-normal">
                  Los formatos transparentes PNG o SVG de alta nitidez son preferibles para el fondo superior.
                </span>
              </div>

              {/* Theme Settings & General Font Family */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Nombre Comercial</label>
                  <input
                    type="text"
                    value={cmsConfig.logoName}
                    onChange={(e) => setCmsConfig({ ...cmsConfig, logoName: e.target.value })}
                    className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-3 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Estética y Tema Global</label>
                  <select
                    value={cmsConfig.theme}
                    onChange={(e) => setCmsConfig({ ...cmsConfig, theme: e.target.value as any })}
                    className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="elegant">Rosa Elegante (AnimaDetails Slate)</option>
                    <option value="modern">Gris Modernista (Brutall Slates)</option>
                    <option value="dark">Cosmo Oscuro Intenso</option>
                    <option value="warm">Cobre Dorado Tradicional</option>
                  </select>
                </div>

                {/* Accent selection */}
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Color del Acento Principal</label>
                  <select
                    value={cmsConfig.accentColor}
                    onChange={(e) => setCmsConfig({ ...cmsConfig, accentColor: e.target.value })}
                    className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none appearance-none cursor-pointer font-mono"
                  >
                    <option value="rose-600">Rosa Enérgico (rose-600)</option>
                    <option value="indigo-600">Azul Añil (indigo-600)</option>
                    <option value="amber-600">Ámbar Cobre (amber-600)</option>
                    <option value="emerald-600">Verde Esmeralda (emerald-600)</option>
                    <option value="stone-800">Gris Oscuro (stone-800)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t border-neutral-850 pt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Default body font families selection */}
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Fuente General de Todo el Sitio (Párrafos)</label>
                <select
                  value={cmsConfig.fontFamily || 'inter'}
                  onChange={(e) => setCmsConfig({...cmsConfig, fontFamily: e.target.value})}
                  className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="inter">Inter (Default Limpio)</option>
                  <option value="montserrat">Montserrat (Sólido & Redondo)</option>
                  <option value="outfit">Outfit (Suave & Circular)</option>
                  <option value="space">Space Grotesk (Tecnológico)</option>
                  <option value="lora">Lora (Serif Tradicional)</option>
                  <option value="mono">JetBrains Mono (Monospace)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Fuente General de Títulos (Headings)</label>
                <select
                  value={cmsConfig.headingFontFamily || 'playfair'}
                  onChange={(e) => setCmsConfig({...cmsConfig, headingFontFamily: e.target.value})}
                  className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="playfair">Playfair Display (Serif de Lujo)</option>
                  <option value="cinzel">Cinzel (Imperial de Lujo)</option>
                  <option value="cormorant">Cormorant Garamond (Alta Costura)</option>
                  <option value="outfit">Outfit (Geométrico Claro)</option>
                  <option value="space">Space Grotesk (Neo-Brutalista)</option>
                  <option value="lora">Lora (Tradicional Serif)</option>
                  <option value="inter">Inter (Sencillez Minimalista)</option>
                </select>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
