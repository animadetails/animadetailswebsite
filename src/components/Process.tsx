import { Lightbulb, Settings2, Sparkles, Check } from 'lucide-react';
import { SiteConfig } from '../types';

interface ProcessProps {
  config: SiteConfig;
}

export default function Process({ config }: ProcessProps) {
  const accentTextColor = `text-${config.accentColor || 'rose-600'}`;
  const accentBgColor = `bg-${config.accentColor || 'rose-600'}`;
  const accentBorderColor = `border-${config.accentColor || 'rose-600'}`;

  const steps = [
    {
      num: "01",
      title: "Idea & Concepto",
      icon: <Lightbulb className="h-6 w-6 text-rose-500" />,
      desc: "Anhelamos conocer tus ideas. Analizamos la identidad de tu marca o tu estilo personal, seleccionando materiales premium y tipografías curadas para tu propuesta digital inicial.",
    },
    {
      num: "02",
      title: "Diseño & Grabado",
      icon: <Settings2 className="h-6 w-6 text-rose-500" />,
      desc: "Procedemos con la confección técnica detallada, el grabado láser de alta resolución o la estampación fina sobre tus artículos para asegurar que la nitidez gráfica sea milimétrica.",
    },
    {
      num: "03",
      title: "Control & Envío",
      icon: <Sparkles className="h-6 w-6 text-rose-500" />,
      desc: "Realizamos una rigurosa curaduría y control de calidad sobre cada artículo. Envolvemos cada pieza con empaque fino de regalo y realizamos el envío seguro a todo el país.",
    }
  ];

  return (
    <section id="proceso" className="bg-white py-24 sm:py-32 scroll-mt-6">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="mx-auto max-w-3xl text-center mb-16 sm:mb-20">
          <h2 className={`text-sm font-semibold tracking-wider ${accentTextColor} uppercase`}>
            El Sello de Excelencia
          </h2>
          <p className="mt-4 text-3xl font-serif font-light tracking-tight text-neutral-900 sm:text-4xl">
            Cómo Creamos Magia Visual
          </p>
          <p className="mt-4 text-sm text-neutral-500 max-w-sm mx-auto font-light">
            Nuestra hoja de ruta para garantizar que cada artículo sea impecable de inicio a fin.
          </p>
        </div>

        {/* Process steps visual layout */}
        <div className="relative mx-auto max-w-5xl mt-12">
          {/* Connector horizontal line for md screens */}
          <div className="absolute top-[52px] left-[15%] right-[15%] hidden h-0.5 bg-neutral-100 md:block" />

          <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
            {steps.map((step, idx) => (
              <div key={idx} className="relative flex flex-col items-center text-center group">
                
                {/* Step Icon circle */}
                <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-white border border-neutral-200/80 shadow-md group-hover:border-rose-400/50 group-hover:shadow-lg transition-all duration-300">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-50">
                    {step.icon}
                  </div>
                  {/* Number tag */}
                  <span className={`absolute -top-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full ${accentBgColor} text-white text-[10px] font-bold tracking-widest`}>
                    {step.num}
                  </span>
                </div>

                {/* Typography and Descriptions */}
                <h3 className="mt-8 font-serif text-xl font-medium text-neutral-900">
                  {step.title}
                </h3>
                
                <p className="mt-3 text-sm leading-relaxed text-neutral-500 font-light max-w-xs">
                  {step.desc}
                </p>

                {/* Connection Arrow for narrow layouts */}
                {idx < 2 && (
                  <div className="mt-6 md:hidden text-neutral-300 font-medium text-lg leading-none">
                    &darr;
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
