import { Lock, Sparkles, LogOut, Layout } from 'lucide-react';
import { SiteConfig } from '../types';

interface NavbarProps {
  config: SiteConfig;
  currentView: 'landing' | 'admin';
  onChangeView: (view: 'landing' | 'admin') => void;
  isAdminLoggedIn: boolean;
  onLogout: () => void;
  onOpenLogin: () => void;
}

export default function Navbar({
  config,
  currentView,
  onChangeView,
  isAdminLoggedIn,
  onLogout,
  onOpenLogin,
}: NavbarProps) {
  // Map Tailwind colors safely
  const accentBorderColor = `border-${config.accentColor || 'rose-600'}`;
  const accentTextColor = `text-${config.accentColor || 'rose-600'}`;
  const accentBgColor = `bg-${config.accentColor || 'rose-600'}`;

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Brand Logo */}
        <div 
          onClick={() => onChangeView('landing')} 
          className="flex cursor-pointer items-center space-x-2.5 text-2xl font-serif font-semibold tracking-wide text-neutral-900"
        >
          <img 
            src={config.logoUrl || "https://lh3.googleusercontent.com/d/1te8exntmfyNoH-qexhv3XuJoExG1cCdC"} 
            alt={config.logoName || "AnimaDetails"} 
            referrerPolicy="no-referrer"
            className="h-9 w-auto object-contain transition-transform hover:scale-105 duration-300"
          />
          <span className="font-serif text-lg tracking-wider font-semibold text-neutral-900 leading-none">AnimaDetails</span>
        </div>

        {/* Desktop Links / Actions */}
        <div className="flex items-center space-x-8">
          {currentView === 'landing' && (
            <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-neutral-600">
              <a href="#servicios" className="hover:text-neutral-900 transition-colors">Servicios</a>
              <a href="#galeria" className="hover:text-neutral-900 transition-colors">Galería</a>
              <a href="#proceso" className="hover:text-neutral-900 transition-colors">Proceso</a>
              <a href="#nosotros" className="hover:text-neutral-900 transition-colors">Filosofía</a>
            </div>
          )}

          <div className="flex items-center space-x-3">
            {currentView === 'admin' ? (
              <button
                onClick={() => onChangeView('landing')}
                className="flex items-center space-x-2 rounded-full border border-neutral-200 px-4 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-all cursor-pointer"
              >
                <Layout className="h-3.5 w-3.5" />
                <span>Ver Landing</span>
              </button>
            ) : null}

            {isAdminLoggedIn ? (
              <div className="flex items-center space-x-2">
                {currentView !== 'admin' && (
                  <button
                    onClick={() => onChangeView('admin')}
                    className={`flex items-center space-x-1.5 rounded-full ${accentBgColor} px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 shadow-sm transition-all cursor-pointer`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Panel Control</span>
                  </button>
                )}
                <button
                  onClick={onLogout}
                  title="Cerrar Sesión"
                  className="rounded-full p-2 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600 transition-all cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="flex items-center space-x-1.5 rounded-full border border-neutral-200 px-4 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 transition-all cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5 text-neutral-400" />
                <span>Equipo</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
