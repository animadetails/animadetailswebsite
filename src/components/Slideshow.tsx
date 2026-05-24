import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, ShoppingBag } from 'lucide-react';
import { SiteConfig } from '../types';

interface SlideshowProps {
  config: SiteConfig;
}

export default function Slideshow({ config }: SlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [driveSlides, setDriveSlides] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const textAccentClass = `text-${config.accentColor || 'rose-600'}`;
  const bgAccentClass = `bg-${config.accentColor || 'rose-600'}`;
  const borderAccentClass = `border-${config.accentColor || 'rose-600'}`;

  useEffect(() => {
    if (config.driveFolderUrl) {
      setIsLoading(true);
      fetch(`/api/drive-folder?url=${encodeURIComponent(config.driveFolderUrl)}`)
        .then(res => {
          if (!res.ok) throw new Error("API responded with error");
          return res.json();
        })
        .then(data => {
          if (data && Array.isArray(data.files) && data.files.length > 0) {
            setDriveSlides(data.files);
          } else {
            setDriveSlides([]);
          }
        })
        .catch(err => {
          console.error("Error al cargar fotos de Google Drive:", err);
          setDriveSlides([]);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setDriveSlides([]);
    }
  }, [config.driveFolderUrl]);

  const defaultSlides = [
    {
      id: "slide-1",
      title: "Impresiones",
      imageUrl: "https://images.unsplash.com/photo-1561070791-26c113006238?auto=format&fit=crop&q=80&w=800",
      description: "Papelería de correspondencia fina, tarjetería y estampados de alta fidelidad."
    },
    {
      id: "slide-2",
      title: "Agendas",
      imageUrl: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&q=80&w=800",
      description: "Planeadores exclusivos con tapas de tela y grabados personalizados."
    },
    {
      id: "slide-3",
      title: "Etiquetas",
      imageUrl: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&q=80&w=800",
      description: "Adhesivos troquelados resistentes al agua perfectos para tus envases."
    },
    {
      id: "slide-4",
      title: "Tazas",
      imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800",
      description: "Mugs grabados y de cerámica fina con diseños e iniciales."
    },
    {
      id: "slide-5",
      title: "T-shirts",
      imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800",
      description: "Prendas cómodas de algodón peinado personalizadas para marcas."
    },
    {
      id: "slide-6",
      title: "Vasos",
      imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800",
      description: "Cristalería grabada para regalos corporativos o uso personal."
    },
    {
      id: "slide-7",
      title: "Termos",
      imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=800",
      description: "Botellas térmicas de acero satinado con grabado láser de alta precisión."
    },
    {
      id: "slide-8",
      title: "Bolsas",
      imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800",
      description: "Tote bags de fibras orgánicas resistentes y ecofriendly."
    }
  ];

  const slides = driveSlides.length > 0 
    ? driveSlides 
    : (config.slideshow && config.slideshow.length > 0 ? config.slideshow : defaultSlides);

  // Auto reset active index if slides length shrinks or changes
  useEffect(() => {
    if (currentIndex >= slides.length) {
      setCurrentIndex(0);
    }
  }, [slides.length, currentIndex]);

  // Auto play slideshow
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="bg-white py-14 border-t border-b border-gray-100 relative">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        
        {/* Header section representing slideshow categories */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 gap-4">
          <div>
            <div className={`flex items-center space-x-2 text-xs font-semibold tracking-wider ${textAccentClass} uppercase mb-2`}>
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {driveSlides.length > 0 ? "Colección Activa (Google Drive)" : "Nuestras Categorías"}
              </span>
              {isLoading && (
                <div className="flex items-center space-x-1.5 ml-2 text-neutral-400 font-normal normal-case">
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping"></span>
                  <span className="text-[10px]">Sincronizando...</span>
                </div>
              )}
            </div>
            <h2 className="text-3xl font-serif font-light tracking-tight text-neutral-900 md:text-4xl">
              Nuestros Artículos Personalizados
            </h2>
          </div>
          <p className="max-w-md text-sm text-neutral-500 font-light">
            Encuentra el compañero ideal para tu marca y rutinas cotidianas. Sincronizado en tiempo real.
          </p>
        </div>

        {/* Categories Bar Indicator Grid */}
        <div className="hidden lg:flex flex-wrap items-center justify-center gap-1.5 mb-8 bg-neutral-50 p-2 rounded-2xl border border-neutral-100/80">
          {slides.map((slide, idx) => (
            <button
              key={slide.id || idx}
              onClick={() => setCurrentIndex(idx)}
              className={`rounded-xl py-2 px-3.5 text-[11px] font-semibold tracking-wide transition-all uppercase text-center min-w-[110px] ${
                currentIndex === idx
                  ? `${bgAccentClass} text-white shadow-sm scale-102`
                  : 'text-neutral-500 hover:text-neutral-900 hover:bg-white'
              }`}
            >
              {slide.title}
            </button>
          ))}
        </div>

        {/* Main interactive Slideshow Container */}
        <div className="relative rounded-3xl overflow-hidden shadow-xl border border-neutral-100 bg-[#FAF9F6] h-[350px] sm:h-[450px] flex flex-col md:flex-row">
          
          {/* Left Block: Image Container with sliding transition */}
          <div className="relative w-full md:w-1/2 h-1/2 md:h-full overflow-hidden shrink-0">
            {slides.map((slide, idx) => (
              <div
                key={slide.id || idx}
                className={`absolute inset-0 transition-all duration-700 ease-in-out transform ${
                  idx === currentIndex
                    ? 'opacity-100 scale-100 translate-x-0'
                    : 'opacity-0 scale-95 translate-x-4 pointer-events-none'
                }`}
              >
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                
                {/* Visual linear gradient on top of image */}
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-neutral-950/60 to-transparent" />
              </div>
            ))}
          </div>

          {/* Right Block: Category Description Informational panel */}
          <div className="w-full md:w-1/2 p-6 sm:p-10 flex flex-col justify-between h-1/2 md:h-full bg-white relative">
            
            {/* Nav Arrows */}
            <div className="absolute top-6 right-6 flex space-x-2">
              <button
                onClick={handlePrev}
                className="p-1.5 rounded-full border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-600 transition-colors cursor-pointer"
                title="Anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={handleNext}
                className="p-1.5 rounded-full border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-600 transition-colors cursor-pointer"
                title="Siguiente"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Content info block */}
            <div className="mt-4 md:mt-10 space-y-4">
              <span className={`text-[10px] tracking-[0.2em] font-bold uppercase ${textAccentClass}`}>
                EXCLUSIVO ANIMADETAILS
              </span>

              {slides.map((slide, idx) => (
                <div
                  key={slide.id || idx + '-txt'}
                  className={`transition-all duration-500 ${
                    idx === currentIndex
                      ? 'opacity-100 translate-y-0 relative'
                      : 'opacity-0 translate-y-4 absolute pointer-events-none'
                  }`}
                >
                  <h3 className="text-2xl sm:text-4xl font-serif font-light text-neutral-900">
                    {slide.title}
                  </h3>
                  <p className="text-neutral-500 font-light text-sm sm:text-base mt-2.5 sm:mt-4 leading-relaxed">
                    {slide.description || "Detalles perfectos elaborados con pasión, listos para realzar tu estilo y regalar momentos inolvidables."}
                  </p>
                </div>
              ))}
            </div>

            {/* Bottom: Action bar */}
            <div className="flex items-center justify-between border-t border-neutral-100 pt-4 mt-4">
              <div className="flex space-x-1.5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === currentIndex ? `w-6 ${bgAccentClass}` : 'w-1.5 bg-neutral-200'
                    }`}
                  />
                ))}
              </div>

              <a
                href="#contacto"
                className={`flex items-center space-x-1 px-4 py-2 rounded-full ${bgAccentClass} text-white text-xs font-semibold hover:shadow transition-shadow cursor-pointer`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Cotizar {slides[currentIndex].title}</span>
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
