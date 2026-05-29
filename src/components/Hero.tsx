import { ArrowRight, Sparkles, Paintbrush, Calendar } from 'lucide-react';
import { SiteConfig } from '../types';

interface HeroProps {
  config: SiteConfig;
}

export default function Hero({ config }: HeroProps) {
  const accentTextColor = `text-${config.accentColor || 'rose-600'}`;
  const accentBgColor = `bg-${config.accentColor || 'rose-600'}`;
  const accentBorderColor = `border-${config.accentColor || 'rose-600'}`;
  const accentFocusRing = `focus:ring-${config.accentColor || 'rose-600'}`;

  return (
    <section className="relative overflow-hidden bg-neutral-50 py-20 lg:py-32">
      {/* Background Radial Ornaments */}
      <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-rose-200/20 blur-3xl" />
      <div className="absolute bottom-10 right-1/4 h-96 w-96 rounded-full bg-amber-100/30 blur-3xl" />
      
      {/* Elegant Dot grid pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-60" />

      <div className="relative mx-auto max-w-7xl px-6 text-center lg:px-8">
        {/* Badge of creativity */}
        <div className="mx-auto mb-8 flex max-w-fit items-center space-x-2 rounded-full border border-neutral-200 bg-white px-4 py-1.5 shadow-sm">
          <Sparkles className={`h-4 w-4 ${accentTextColor}`} />
          <span className="text-xs font-semibold tracking-wider text-neutral-600 uppercase">
            Artículos Personalizados & Impresiones Finas
          </span>
        </div>

        {/* Elegant Display Headings - Playfair Serif */}
        <h1 id="custom-heroTitle" className="mx-auto max-w-4xl text-4xl font-serif font-light tracking-tight text-neutral-900 sm:text-6xl lg:text-7xl leading-tight">
          {config.textStyles?.heroTitle?.text || config.heroTitle || "Transformamos tus ideas en momentos visuales inolvidables"}
        </h1>

        {/* Persuasive subtitle - Inter sans */}
        <p id="custom-heroSub" className="mx-auto mt-8 max-w-2xl text-base sm:text-lg leading-relaxed text-neutral-600 font-light">
          {config.textStyles?.heroSub?.text || config.heroSub || "Artículos exclusivos grabados y personalizados para tu día a día, marcas distinguidas y regalos de alta costura corporativa en República Dominicana."}
        </p>

        {/* Conversion CTA Group */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="#contacto"
            className={`group flex items-center space-x-2 rounded-full ${accentBgColor} px-8 py-4 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:opacity-95 transition-all w-full sm:w-auto justify-center cursor-pointer`}
          >
            <span>{config.heroCta || "Cotizar mi Proyecto"}</span>
            <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
          </a>
          
          <a
            href="#servicios"
            className="flex items-center space-x-2 rounded-full border border-neutral-200 bg-white px-8 py-4 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 transition-all w-full sm:w-auto justify-center cursor-pointer"
          >
            <Paintbrush className="h-4 w-4 text-neutral-400" />
            <span>Explorar Artículos</span>
          </a>
        </div>

        {/* Visual Showcase - Mini highlights bar */}
        <div className="mt-16 border-t border-neutral-200/50 pt-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto text-left">
            <div className="p-4 rounded-xl hover:bg-white/50 transition-all">
              <span className={`block font-serif text-3xl font-light ${accentTextColor}`}>Premium</span>
              <span className="text-xs text-neutral-500 font-medium tracking-wider uppercase mt-1">Acabados finos a mano</span>
            </div>
            <div className="p-4 rounded-xl hover:bg-white/50 transition-all">
              <span className={`block font-serif text-3xl font-light ${accentTextColor}`}>+10k</span>
              <span className="text-xs text-neutral-500 font-medium tracking-wider uppercase mt-1">Artículos Entregados</span>
            </div>
            <div className="p-4 rounded-xl hover:bg-white/50 transition-all">
              <span className={`block font-serif text-3xl font-light ${accentTextColor}`}>Láser</span>
              <span className="text-xs text-neutral-500 font-medium tracking-wider uppercase mt-1">Grabado de alta precisión</span>
            </div>
            <div className="p-4 rounded-xl hover:bg-white/50 transition-all">
              <span className={`block font-serif text-3xl font-light ${accentTextColor}`}>RD</span>
              <span className="text-xs text-neutral-500 font-medium tracking-wider uppercase mt-1">Envío a toda República Dominicana</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
