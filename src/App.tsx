import { useState, useEffect, FormEvent } from 'react';
import { 
  Lock, Sparkles, Phone, Instagram, ArrowUp, X, Sparkle, AlertCircle 
} from 'lucide-react';
import { SiteConfig } from './types';
import { api, isSupabaseConfigured } from './lib/supabase';

// IMPORT COMPONENT FILES
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Slideshow from './components/Slideshow';
import Services from './components/Services';
import About from './components/About';
import Portfolio from './components/Portfolio';
import Process from './components/Process';
import ContactForm from './components/ContactForm';
import AdminPortal from './components/AdminPortal';
import BusinessSuitePromo from './components/BusinessSuitePromo';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'admin'>('landing');
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);
  
  // LOGIN POPUP OVERLAY State
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // SESS LOGINS State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return localStorage.getItem('animadetails_is_logged_in') === 'true';
  });
  const [userRole, setUserRole] = useState<'admin' | 'producción' | null>(() => {
    return (localStorage.getItem('animadetails_user_role') as 'admin' | 'producción') || null;
  });

  // Load site config on mount
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const config = await api.getSiteConfig();
        setSiteConfig(config);
      } catch (err) {
        console.error('Error fetching site configuration:', err);
      }
    };
    loadConfig();
  }, []);

  // Update navbar role check on storage update
  const syncAuthState = () => {
    setIsAdminLoggedIn(localStorage.getItem('animadetails_is_logged_in') === 'true');
    setUserRole((localStorage.getItem('animadetails_user_role') as any) || null);
  };

  const handleOpenLogin = () => {
    setLoginError('');
    setUsername('');
    setPassword('');
    setIsLoginModalOpen(true);
  };

  const handleModalLogin = (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const normalizedUser = username.trim().toLowerCase();
    
    if ((normalizedUser === 'animadetails' && password === 'sublimacion') || (normalizedUser === 'admin@animadetails.com' && password === 'admin2026')) {
      setIsAdminLoggedIn(true);
      setUserRole('admin');
      localStorage.setItem('animadetails_is_logged_in', 'true');
      localStorage.setItem('animadetails_user_role', 'admin');
      setIsLoginModalOpen(false);
      setCurrentView('admin');
    } else if (normalizedUser === 'equipo@animadetails.com' && password === 'produccion') {
      setIsAdminLoggedIn(true);
      setUserRole('producción');
      localStorage.setItem('animadetails_is_logged_in', 'true');
      localStorage.setItem('animadetails_user_role', 'producción');
      setIsLoginModalOpen(false);
      setCurrentView('admin');
    } else {
      setLoginError('Credenciales incorrectas. Ver sugerencias abajo.');
    }
  };

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    setUserRole(null);
    localStorage.removeItem('animadetails_is_logged_in');
    localStorage.removeItem('animadetails_user_role');
    setCurrentView('landing');
  };

  const handleUpdateConfig = (newConfig: SiteConfig) => {
    setSiteConfig(newConfig);
  };

  const getDynamicStyles = () => {
    if (!siteConfig) return '';
    
    const fontFamilies: Record<string, string> = {
      inter: '"Inter", sans-serif',
      playfair: '"Playfair Display", Georgia, serif',
      mono: '"JetBrains Mono", monospace',
      space: '"Space Grotesk", sans-serif',
      montserrat: '"Montserrat", sans-serif',
      lora: '"Lora", serif',
      cormorant: '"Cormorant Garamond", serif',
      cinzel: '"Cinzel", serif',
      outfit: '"Outfit", sans-serif',
    };

    const fontWeights: Record<string, string> = {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    };

    let styleStr = '';

    // Global font override
    if (siteConfig.fontFamily && fontFamilies[siteConfig.fontFamily]) {
      styleStr += `
        body, html, #root, .app-font-family {
          font-family: ${fontFamilies[siteConfig.fontFamily]} !important;
        }
      `;
    }

    // Global body font weight override
    if (siteConfig.fontWeight && fontWeights[siteConfig.fontWeight]) {
      styleStr += `
        body, p, span, li, a, label, input, select, textarea {
          font-weight: ${fontWeights[siteConfig.fontWeight]} !important;
        }
      `;
    }

    // Heading font family override
    if (siteConfig.headingFontFamily && fontFamilies[siteConfig.headingFontFamily]) {
      styleStr += `
        h1, h2, h3, h4, h5, h6, .font-serif, .font-display, .heading-family {
          font-family: ${fontFamilies[siteConfig.headingFontFamily]} !important;
        }
      `;
    }

    // Heading weight override
    if (siteConfig.headingWeight && fontWeights[siteConfig.headingWeight]) {
      styleStr += `
        h1, h2, h3, h4, h5, h6, .heading-weight {
          font-weight: ${fontWeights[siteConfig.headingWeight]} !important;
        }
      `;
    }

    // Global bold check
    if (siteConfig.boldAllText) {
      styleStr += `
        p, span, li, a, label, div, select, button, input {
          font-weight: 700 !important;
        }
        h1, h2, h3, h4, h5, h6, .font-serif, .font-display {
          font-weight: 800 !important;
        }
      `;
    }

    // Custom Text Styles Overrides
    if (siteConfig.textStyles) {
      Object.entries(siteConfig.textStyles).forEach(([key, s]: [string, any]) => {
        if (!s) return;
        let rules = '';
        if (s.fontFamily && fontFamilies[s.fontFamily]) {
          rules += `font-family: ${fontFamilies[s.fontFamily]} !important;`;
        }
        if (s.fontSize) {
          const val = s.fontSize.endsWith('px') || s.fontSize.endsWith('rem') || s.fontSize.endsWith('%') || s.fontSize.endsWith('em') 
            ? s.fontSize 
            : `${s.fontSize}px`;
          rules += `font-size: ${val} !important;`;
        }
        if (s.color) {
          rules += `color: ${s.color} !important;`;
        }
        if (s.fontWeight && fontWeights[s.fontWeight]) {
          rules += `font-weight: ${fontWeights[s.fontWeight]} !important;`;
        } else if (s.fontWeight) {
          rules += `font-weight: ${s.fontWeight} !important;`;
        }
        if (rules) {
          styleStr += `
            #custom-${key} {
              ${rules}
            }
          `;
        }
      });
    }

    return styleStr;
  };

  if (!siteConfig) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white text-neutral-800 font-sans">
        <div className="inline-block h-9 w-9 animate-spin rounded-full border-4 border-rose-600 border-r-transparent mb-5" />
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 animate-pulse">
          Cargando AnimaDetails...
        </p>
      </div>
    );
  }

  const phoneRaw = "8094492390";
  const phoneFormatted = "809-449-2390";

  return (
    <div className="min-h-screen bg-white text-neutral-850 font-sans antialiased selection:bg-rose-100 selection:text-rose-700">
      {/* Dynamic Font Config Overlay */}
      <style dangerouslySetInnerHTML={{ __html: getDynamicStyles() }} />
      
      {/* Floating Header Navigation Bar */}
      <Navbar
        config={siteConfig}
        currentView={currentView}
        onChangeView={setCurrentView}
        isAdminLoggedIn={isAdminLoggedIn}
        onLogout={handleLogout}
        onOpenLogin={handleOpenLogin}
      />

      {/* RENDER CURRENT VIEW */}
      {currentView === 'admin' ? (
        <AdminPortal
          config={siteConfig}
          onUpdateConfig={handleUpdateConfig}
          onClose={() => setCurrentView('landing')}
        />
      ) : (
        /* LANDING PAGE VIEW */
        <main className="animate-fade-in">
          
          {/* Dynamic Hero Promotion Banner */}
          <Hero config={siteConfig} />

          {/* Interactive Categories Slideshow */}
          <Slideshow config={siteConfig} />

          {/* Dynamic Services listing breakdown */}
          <Services config={siteConfig} />

          {/* About philosophy context highlights */}
          <About config={siteConfig} />

          {/* Bento dynamic interactive Portfolio */}
          <Portfolio config={siteConfig} />

          {/* Promotional Business suite advertising block */}
          <BusinessSuitePromo config={siteConfig} onOpenLogin={handleOpenLogin} />

          {/* 3 Step Workflow Roadmap timeline */}
          <Process config={siteConfig} />

          {/* Lead Quotation generation form & Whatsapp click CTA */}
          <ContactForm config={siteConfig} />

          {/* PERSISTENT ELEGANT LANDING FOOTER */}
          <footer className="bg-neutral-950 text-white pt-16 pb-12 border-t border-neutral-900">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-10 border-b border-neutral-900 pb-12 mb-10">
                
                {/* Branding descriptor block */}
                <div className="md:col-span-5 space-y-4">
                  <span className="text-2xl font-serif font-bold tracking-wider text-rose-500 block">AnimaDetails</span>
                  <p className="text-sm text-neutral-400 font-light leading-relaxed max-w-sm">
                    {siteConfig.heroSub || "Artículos grabados y grabados de alta nitidez para tu marca."}
                  </p>
                  <span className="block text-xs text-neutral-500 font-light">Santo Domingo, República Dominicana</span>
                </div>

                {/* Direct quick access anchors */}
                <div className="md:col-span-3 space-y-3">
                  <span className="block text-[11px] font-bold tracking-widest uppercase text-neutral-400">Navegación</span>
                  <ul className="text-xs space-y-2.5 font-light text-neutral-400">
                    <li><a href="#servicios" className="hover:text-rose-400 transition-colors">Universos Creativos</a></li>
                    <li><a href="#galeria" className="hover:text-rose-400 transition-colors">Portafolio Pinterest</a></li>
                    <li><a href="#proceso" className="hover:text-rose-400 transition-colors">Hoja de Ruta</a></li>
                    <li><a href="#contacto" className="hover:text-rose-400 transition-colors">Cotiza tu Proyecto</a></li>
                  </ul>
                </div>

                {/* Direct contact info block & Instagram redirect */}
                <div className="md:col-span-4 space-y-4">
                  <span className="block text-[11px] font-bold tracking-widest uppercase text-neutral-400">Soporte Directo & Redes</span>
                  
                  <div className="space-y-2 text-xs font-light text-neutral-400">
                    <p className="flex items-center space-x-2">
                      <Phone className="h-3.5 w-3.5 text-neutral-500" />
                      <span>WhatsApp/Tel: <strong className="text-neutral-200">+{phoneFormatted}</strong></span>
                    </p>
                    <p className="flex items-center space-x-2">
                      <Instagram className="h-3.5 w-3.5 text-neutral-500" />
                      <a 
                        href="https://instagram.com" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="hover:text-rose-400 transition-colors"
                      >
                        Instagram Destacado
                      </a>
                    </p>
                  </div>

                  {/* Team key indicator gate in footer */}
                  <div className="pt-2 border-t border-neutral-900/40">
                    <button
                      onClick={handleOpenLogin}
                      className="text-[10px] text-neutral-500 hover:text-rose-400 font-semibold tracking-wider flex items-center space-x-1.5 uppercase transition-colors"
                    >
                      <Lock className="h-3 w-3" />
                      <span>Acceso Administrativo Artículos & Gastos</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* Legal guidelines and copyright bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-500 font-light gap-4">
                <p>&copy; {new Date().getFullYear()} AnimaDetails. Todos los derechos reservados.</p>
                <div className="flex items-center space-x-1">
                  <Sparkle className="h-3.5 w-3.5 text-rose-500 animate-pulse" />
                  <span>Diseño y Finanzas Corporativas</span>
                </div>
              </div>
            </div>
          </footer>

        </main>
      )}

      {/* ACCESO EQUIPO / LOGIN MODAL */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/85 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-[24px] border border-neutral-800 bg-neutral-900 p-6 shadow-2xl text-center">
            
            {/* Close button modal */}
            <button
              onClick={() => setIsLoginModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 mb-4">
              <Lock className="h-5 w-5" />
            </span>
            
            <h3 className="text-lg font-serif font-medium text-white">Inicio de Sesión Seguro</h3>
            <p className="text-[11px] text-neutral-400 mt-1 max-w-xs mx-auto">
              Ingresa al software interno de control financiero, metas de bodas y CMS de AnimaDetails.
            </p>

            {loginError && (
              <div className="my-4 rounded-xl bg-rose-950/30 border border-rose-900/40 p-3 text-left text-xs text-rose-200">
                {loginError}
              </div>
            )}

            <form onSubmit={handleModalLogin} className="mt-5 space-y-4 text-left text-xs">
               <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Nombre de Usuario</label>
                 <input
                  type="text"
                   required
                   value={username}
                   onChange={(e) => setUsername(e.target.value)}
                   className="mt-1 block w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                  placeholder="Ej. animadetails"
                 />
               </div>

               <div>
                 <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Contraseña</label>
                 <input
                   type="password"
                   required
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   className="mt-1 block w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                   placeholder="••••••••"
                 />
               </div>

               <button
                 type="submit"
                 className="w-full mt-6 rounded-xl bg-rose-600 py-3 text-xs font-semibold text-white shadow-md hover:bg-rose-500 transition"
               >
                 Ingresar al Sistema
               </button>
             </form>

             {/* Quick pre-configured triggers for testing sandbox */}
             <div className="mt-6 pt-5 border-t border-neutral-800 text-left">
               <span className="block text-[10px] font-bold uppercase tracking-wide text-neutral-400">⚡ Credenciales rápidas (Test en 1-click):</span>
               
               <div className="mt-3.5 gap-2 grid grid-cols-2 text-[10px]">
                 <button
                   type="button"
                   onClick={() => { setUsername('animadetails'); setPassword('sublimacion'); }}
                   className="p-2.5 rounded-xl border border-neutral-800 bg-neutral-950 text-left hover:border-rose-500/30 transition shadow-sm cursor-pointer"
                 >
                   <strong className="block text-rose-400">AnimaDetails</strong>
                   <span className="text-[9px] text-neutral-500 block">sublimacion</span>
                 </button>

                 <button
                   type="button"
                   onClick={() => { setUsername('equipo@animadetails.com'); setPassword('produccion'); }}
                   className="p-2.5 rounded-xl border border-neutral-800 bg-neutral-950 text-left hover:border-amber-400/30 transition shadow-sm cursor-pointer"
                 >
                   <strong className="block text-amber-400">Equipo Base</strong>
                   <span className="text-[9px] text-neutral-500 block">produccion</span>
                 </button>
               </div>
             </div>

          </div>
        </div>
      )}

    </div>
  );
}
