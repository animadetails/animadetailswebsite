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
import WebBuilder from './components/WebBuilder';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'admin' | 'builder'>('landing');
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);
  
  // LOGIN POPUP OVERLAY State (Business Suite)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // WEB BUILDER ONLY-PASSWORD State (Editor Web)
  const [isWebBuilderLoggedIn, setIsWebBuilderLoggedIn] = useState(() => {
    return localStorage.getItem('animadetails_web_builder_logged_in') === 'true';
  });
  const [isWebBuilderModalOpen, setIsWebBuilderModalOpen] = useState(false);
  const [webBuilderPassword, setWebBuilderPassword] = useState('');
  const [webBuilderError, setWebBuilderError] = useState('');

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

  const handleOpenLogin = () => {
    setLoginError('');
    setUsername('');
    setPassword('');
    setIsLoginModalOpen(true);
  };

  const handleOpenWebBuilderLogin = () => {
    setWebBuilderError('');
    setWebBuilderPassword('');
    setIsWebBuilderModalOpen(true);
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
      setLoginError('Credenciales incorrectas. Intente nuevamente.');
    }
  };

  const handleWebBuilderLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setWebBuilderError('');

    if (webBuilderPassword === 'anima') {
      setIsWebBuilderLoggedIn(true);
      localStorage.setItem('animadetails_web_builder_logged_in', 'true');
      setIsWebBuilderModalOpen(false);
      setCurrentView('builder');
    } else {
      setWebBuilderError('Contraseña incorrecta.');
    }
  };

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    setUserRole(null);
    localStorage.removeItem('animadetails_is_logged_in');
    localStorage.removeItem('animadetails_user_role');
    
    setIsWebBuilderLoggedIn(false);
    localStorage.removeItem('animadetails_web_builder_logged_in');

    setCurrentView('landing');
  };

  const handleUpdateConfig = (newConfig: SiteConfig) => {
    setSiteConfig(newConfig);
  };

  const handleSaveConfigAndSync = async (newConfig: SiteConfig) => {
    try {
      const saved = await api.saveSiteConfig(newConfig);
      setSiteConfig(saved);
    } catch (e) {
      console.error('Error saving WebBuilder config changes:', e);
      throw e;
    }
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
        isWebBuilderLoggedIn={isWebBuilderLoggedIn}
        onLogout={handleLogout}
        onOpenLogin={handleOpenLogin}
        onOpenWebBuilderLogin={handleOpenWebBuilderLogin}
      />

      {/* RENDER CURRENT VIEW */}
      {currentView === 'builder' ? (
        <WebBuilder
          config={siteConfig}
          onSaveConfig={handleSaveConfigAndSync}
          onClose={() => setCurrentView('landing')}
        />
      ) : currentView === 'admin' ? (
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

                  {/* Team key indicator gates in footer */}
                  <div className="pt-2 border-t border-neutral-900/40 space-y-2 flex flex-col text-left">
                    <button
                      onClick={handleOpenWebBuilderLogin}
                      className="text-[10px] text-neutral-500 hover:text-rose-400 font-semibold tracking-wider flex items-center space-x-1.5 uppercase transition-colors text-left"
                    >
                      <Sparkle className="h-3 w-3 text-rose-500 shrink-0" />
                      <span>Editor Web (Estilo Elementor)</span>
                    </button>

                    <button
                      onClick={handleOpenLogin}
                      className="text-[10px] text-neutral-500 hover:text-rose-405 font-semibold tracking-wider flex items-center space-x-1.5 uppercase transition-colors text-left"
                    >
                      <Lock className="h-3 w-3 shrink-0" />
                      <span>Business Suite (Artículos & Gastos)</span>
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

            {/* MODAL 1: BUSINESS SUITE LOGIN (USERNAME & PASSWORD) - NO DEMO CREDS */}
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

            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-800 text-rose-500 mb-4 border border-neutral-700">
              <Lock className="h-5 w-5" />
            </span>
            
            <h3 className="text-lg font-serif font-medium text-white">Business Suite</h3>
            <p className="text-[11px] text-neutral-400 mt-1 max-w-xs mx-auto">
              Ingresa al software de control financiero, almacenes, facturación y órdenes de tus negocios.
            </p>

            {loginError && (
              <div className="my-4 rounded-xl bg-rose-955/35 border border-rose-900/40 p-3 text-left text-xs text-rose-200">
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
                   placeholder="Ingresa tu usuario corporativo"
                 />
               </div>

               <div>
                 <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Contraseña Personal</label>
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
                 className="w-full mt-6 rounded-xl bg-neutral-850 hover:bg-neutral-800 border border-neutral-700 py-3 text-xs font-semibold text-white shadow-md transition"
               >
                 Verificar Identidad
               </button>
             </form>

          </div>
        </div>
      )}

      {/* MODAL 2: WEB BUILDER LOGIN (PASSWORD ONLY) - NO DEMO CREDS */}
      {isWebBuilderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/85 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-[24px] border border-neutral-850 bg-neutral-900 p-6 shadow-2xl text-center">
            
            {/* Close button modal */}
            <button
               onClick={() => setIsWebBuilderModalOpen(false)}
               className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-955/20 text-rose-500 mb-4 border border-rose-500/25">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </span>
            
            <h3 className="text-lg font-serif font-medium text-white">Editor Web Anima</h3>
            <p className="text-[11px] text-neutral-400 mt-1 max-w-xs mx-auto">
              Ingresa la clave de diseño para editar textos por bloques (estilo Elementor) y cambiar imágenes del catálogo.
            </p>

            {webBuilderError && (
              <div className="my-4 rounded-xl bg-rose-950/30 border border-rose-900/40 p-3 text-left text-xs text-rose-200">
                {webBuilderError}
              </div>
            )}

            <form onSubmit={handleWebBuilderLoginSubmit} className="mt-5 space-y-4 text-left text-xs">
               <div>
                 <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Clave de Acceso</label>
                 <input
                   type="password"
                   required
                   value={webBuilderPassword}
                   onChange={(e) => setWebBuilderPassword(e.target.value)}
                   className="mt-1 block w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                   placeholder="••••••••"
                   autoFocus
                 />
               </div>

               <button
                 type="submit"
                 className="w-full mt-6 rounded-xl bg-rose-600 hover:bg-rose-500 py-3 text-xs font-semibold text-white shadow-md transition"
               >
                 Desbloquear Editor
               </button>
             </form>

          </div>
        </div>
      )}

    </div>
  );
}
