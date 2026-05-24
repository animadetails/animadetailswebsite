import { Award, Box, Sparkles, Check } from 'lucide-react';
import { SiteConfig } from '../types';

interface ServicesProps {
  config: SiteConfig;
}

export default function Services({ config }: ServicesProps) {
  const accentTextColor = `text-${config.accentColor || 'rose-600'}`;
  const accentBgColor = `bg-${config.accentColor || 'rose-600'}`;
  const accentBorderColor = `border-${config.accentColor || 'rose-600'}`;
  const accentCheckBg = `bg-${config.accentColor || 'rose-600'}/10`;

  // Render icons dynamically based on index
  const getIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Award className={`h-6 w-6 ${accentTextColor}`} />;
      case 1:
        return <Box className={`h-6 w-6 ${accentTextColor}`} />;
      default:
        return <Sparkles className={`h-6 w-6 ${accentTextColor}`} />;
    }
  };

  return (
    <section id="servicios" className="bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="mx-auto max-w-3xl text-center mb-16 sm:mb-24">
          <h2 className={`text-sm font-semibold tracking-wider ${accentTextColor} uppercase`}>
            Nuestros Universos de Artículos
          </h2>
          <p className="mt-4 text-3xl font-serif font-light tracking-tight text-neutral-900 sm:text-4xl">
            Soluciones exclusivas de grabado, impresión y costura a la medida de tu marca
          </p>
          <div className="mx-auto mt-6 h-1 w-12 bg-neutral-200 rounded" />
        </div>

        {/* Dynamic Services grid */}
        <div className="mx-auto grid max-w-none grid-cols-1 gap-8 md:grid-cols-3">
          {config.services.map((service, index) => (
            <div
              key={index}
              className="flex flex-col justify-between rounded-3xl border border-neutral-100 bg-neutral-50/50 p-8 hover:bg-neutral-50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div>
                {/* Icon Circle */}
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm border border-neutral-100">
                  {getIcon(index)}
                </div>

                <h3 className="mt-6 font-serif text-xl font-medium text-neutral-900">
                  {service.title}
                </h3>
                
                <p className="mt-4 text-sm leading-relaxed text-neutral-600 font-light">
                  {service.description}
                </p>

                {/* Bullets Sub-items list */}
                <ul className="mt-8 space-y-3.5 border-t border-neutral-200/50 pt-6">
                  {service.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex items-start space-x-3 text-sm text-neutral-700 font-light">
                      <div className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${accentCheckBg} ${accentTextColor}`}>
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bottom Card Decoration */}
              <div className="mt-8 pt-4">
                <a
                  href="#contacto"
                  className={`inline-flex items-center space-x-1.5 text-xs font-semibold ${accentTextColor} hover:underline uppercase tracking-wider`}
                >
                  <span>Solicitar catálogo</span>
                  <span>&rarr;</span>
                </a>
              </div>
            </div>
          ))}
        </div>
        
      </div>
    </section>
  );
}
