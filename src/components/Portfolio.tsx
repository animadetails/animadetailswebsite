import { useState } from 'react';
import { Camera, Eye, Plus } from 'lucide-react';
import { SiteConfig, PortfolioItem } from '../types';

interface PortfolioProps {
  config: SiteConfig;
}

export default function Portfolio({ config }: PortfolioProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todo');
  const [lightboxImage, setLightboxImage] = useState<PortfolioItem | null>(null);

  const categories = ['Todo', ...Array.from(new Set(config.portfolio.map(p => p.category)))];

  const filteredItems = selectedCategory === 'Todo'
    ? config.portfolio
    : config.portfolio.filter(p => p.category === selectedCategory);

  const accentTextColor = `text-${config.accentColor || 'rose-600'}`;
  const accentBgColor = `bg-${config.accentColor || 'rose-600'}`;
  const accentBorderColor = `border-${config.accentColor || 'rose-600'}`;
  const accentActiveBtn = `${accentBgColor} text-white`;

  return (
    <section id="galeria" className="bg-neutral-50 py-24 sm:py-32 scroll-mt-6">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="mx-auto max-w-3xl text-center mb-12">
          <h2 className={`text-sm font-semibold tracking-wider ${accentTextColor} uppercase`}>
            Curaduría de Creaciones
          </h2>
          <p className="mt-4 text-3xl font-serif font-light tracking-tight text-neutral-900 sm:text-4xl">
            Galería de Artículos Personalizados
          </p>
          <p className="mt-4 text-sm text-neutral-500 max-w-lg mx-auto font-light">
            Explora texturas, grabados láser de alta precisión y acabados premium ejecutados con el sello fino de AnimaDetails.
          </p>
        </div>

        {/* Filter Navigation */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12 sm:mb-16">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wide border transition-all cursor-pointer ${
                selectedCategory === category
                  ? accentActiveBtn + ' ' + accentBorderColor
                  : 'bg-white border-neutral-200 text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Bento/Pinterest Portfolio Grid */}
        <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 space-y-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="relative break-inside-avoid rounded-3xl overflow-hidden group cursor-pointer bg-white border border-neutral-100/60 shadow-sm transition-all duration-300 hover:shadow-lg"
              onClick={() => setLightboxImage(item)}
            >
              {/* Image with ReferrerPolicy no-referrer as requested by the image skill */}
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-auto object-cover max-h-[480px] rounded-3xl transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />

              {/* Dynamic Overlay info on hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 via-neutral-900/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6 rounded-3xl">
                <span className="text-xs text-rose-300 tracking-wider uppercase font-semibold mb-1">
                  {item.category}
                </span>
                <h3 className="text-base text-white font-serif font-medium leading-snug">
                  {item.title}
                </h3>
                <div className="mt-3 flex items-center space-x-1 text-xs text-neutral-300 font-light pt-3 border-t border-white/15">
                  <Eye className="h-3.5 w-3.5" />
                  <span>Ver a pantalla completa</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-neutral-200">
            <p className="text-sm text-neutral-400 font-light">No hay proyectos para mostrar en esta categoría.</p>
          </div>
        )}

      </div>

      {/* Modern Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/95 p-4 backdrop-blur-sm cursor-zoom-out animate-fade-in"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden flex flex-col items-center">
            <img
              src={lightboxImage.imageUrl}
              alt={lightboxImage.title}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl"
            />
            <div className="mt-4 text-center cursor-default" onClick={(e) => e.stopPropagation()}>
              <span className={`text-xs uppercase font-semibold tracking-wider ${accentTextColor}`}>
                {lightboxImage.category}
              </span>
              <h4 className="text-lg text-white font-serif font-light mt-1">
                {lightboxImage.title}
              </h4>
              <button
                onClick={() => setLightboxImage(null)}
                className="mt-3 text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                Cerrar vista
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
