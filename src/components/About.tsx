import { Star, ShieldCheck, HeartHandshake } from 'lucide-react';
import { SiteConfig } from '../types';

interface AboutProps {
  config: SiteConfig;
}

export default function About({ config }: AboutProps) {
  const accentTextColor = `text-${config.accentColor || 'rose-600'}`;
  const accentBgColor = `bg-${config.accentColor || 'rose-600'}`;
  const accentBorderColor = `border-${config.accentColor || 'rose-600'}`;
  
  return (
    <section id="nosotros" className="relative scroll-mt-12 overflow-hidden bg-neutral-900 py-24 sm:py-32 text-white">
      {/* Background Ornament Art */}
      <div className="absolute top-0 right-0 -mr-20 h-96 w-96 rounded-full bg-rose-950/20 blur-3xl" />
      <div className="absolute bottom-0 left-0 -ml-20 h-96 w-96 rounded-full bg-amber-950/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 items-center">
          
          {/* Left panel text design */}
          <div className="space-y-8">
            <span className={`text-xs font-semibold tracking-wider ${accentTextColor} uppercase`}>
              Filosofía AnimaDetails
            </span>
            
            <h2 id="custom-aboutTitle" className="text-3xl sm:text-4xl font-serif font-light tracking-tight leading-tight">
              {config.textStyles?.aboutTitle?.text || "Creemos que las grandes historias se cuentan a través de pequeños detalles"}
            </h2>

            <p id="custom-aboutText" className="text-base text-neutral-300 font-light leading-relaxed">
              {config.textStyles?.aboutText?.text || config.aboutText || "AnimaDetails nació con la pasión de cuidar cada detalle. Creemos que los artículos para tu marca y rutinas cotidianas no son solo objetos simples, sino el reflejo de la esencia y las emociones de quien los crea."}
            </p>

            <blockquote className={`border-l-2 ${accentBorderColor} pl-6 my-6 italic text-neutral-400 font-serif font-light text-lg`}>
              "El diseño no es solo lo que se ve y siente. El diseño es cómo funciona la experiencia entera en el corazón de tu día a día."
            </blockquote>

            <p id="custom-aboutPhilosophy" className="text-base text-neutral-300 font-light leading-relaxed">
              {config.textStyles?.aboutPhilosophy?.text || config.aboutPhilosophy || "Nuestro enfoque combina la elegancia artesanal, la precisión en el diseño digital y tecnologías de impresión de última gama. Hacemos que cada artículo personalizado cuente una historia única."}
            </p>
          </div>

          {/* Right panel graphic boxes/bento style info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <div className="rounded-2xl bg-neutral-800/60 p-6 border border-neutral-800 hover:border-neutral-700 transition-all">
              <Star className="h-6 w-6 text-rose-400 mb-4" />
              <h4 className="font-serif text-lg font-medium text-white">Calidad Artesanal</h4>
              <p className="mt-2 text-sm text-neutral-400 font-light leading-relaxed">
                Cada costura fina, cada grabado láser de alta resolución y cada empaque personalizado está terminado con un estándar de excelencia premium.
              </p>
            </div>

            <div className="rounded-2xl bg-neutral-800/60 p-6 border border-neutral-800 hover:border-neutral-700 transition-all">
              <ShieldCheck className="h-6 w-6 text-emerald-400 mb-4" />
              <h4 className="font-serif text-lg font-medium text-white">Precisión & Logística</h4>
              <p className="mt-2 text-sm text-neutral-400 font-light leading-relaxed">
                Cumplimos a cabalidad con los tiempos de entrega pactados. Tu tranquilidad es nuestro activo más valioso durante la confección de tus artículos.
              </p>
            </div>

            <div className="rounded-2xl bg-neutral-800/60 p-6 border border-neutral-800 hover:border-neutral-700 transition-all sm:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <HeartHandshake className="h-6 w-6 text-rose-400 shrink-0" />
                <h4 className="font-serif text-lg font-medium text-white">Asesoría de Inicio a Fin</h4>
              </div>
              <p className="text-sm text-neutral-400 font-light leading-relaxed">
                No eres un cliente más; diseñamos codo a codo contigo. Desde los bocetos iniciales y la selección de materiales hasta la entrega final de tus piezas, te acompañamos permanentemente.
              </p>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
