import { Lock, Sparkles, LogOut, Layout, Sparkle } from 'lucide-react';
import { SiteConfig } from '../types';

interface NavbarProps {
  config: SiteConfig;
  currentView: 'landing' | 'admin' | 'builder';
  onChangeView: (view: 'landing' | 'admin' | 'builder') => void;
  isAdminLoggedIn: boolean;
  isWebBuilderLoggedIn: boolean;
  onLogout: () => void;
  onOpenLogin: () => void;
  onOpenWebBuilderLogin: () => void;
}

export default function Navbar({
  config,
  currentView,
  onChangeView,
  isAdminLoggedIn,
  isWebBuilderLoggedIn,
  onLogout,
  onOpenLogin,
  onOpenWebBuilderLogin,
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
            {currentView !== 'landing' ? (
              <button
                onClick={() => onChangeView('landing')}
                className="flex items-center space-x-2 rounded-full border border-neutral-200 px-4 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-all cursor-pointer"
              >
                <Layout className="h-3.5 w-3.5" />
                <span>Ver Landing Page</span>
              </button>
            ) : null}

            {/* Editor Web Access Status */}
            {isWebBuilderLoggedIn ? (
              <div className="flex items-center space-x-1.5">
                {currentView !== 'builder' && (
                  <button
                    onClick={() => onChangeView('builder')}
                    className="flex items-center space-x-1.5 rounded-full bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 shadow-sm transition-all cursor-pointer"
                  >
                    <Sparkle className="h-3.5 w-3.5 animate-pulse text-rose-200" />
                    <span>Editor Web</span>
                  </button>
                )}
              </div>
            ) : (
              currentView === 'landing' && (
                <button
                  onClick={onOpenWebBuilderLogin}
                  title="Acceso al editor de la página"
                  className="flex items-center space-x-1.5 rounded-full border border-rose-200 bg-rose-50/50 px-3.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 transition-all cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                  <span className="hidden sm:inline">Editor Web</span>
                </button>
              )
            )}

            {/* Business Suite Access Status */}
            {isAdminLoggedIn ? (
              <div className="flex items-center space-x-1.5">
                {currentView !== 'admin' && (
                  <button
                    onClick={() => onChangeView('admin')}
                    className="flex items-center space-x-1.5 rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 shadow-sm transition-all cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5 text-rose-400" />
                    <span>Business Suite</span>
                  </button>
                )}
              </div>
            ) : (
              currentView === 'landing' && (
                <button
                  onClick={onOpenLogin}
                  title="Acceso al software de gestión comercial"
                  className="flex items-center space-x-1.5 rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 transition-all cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                  <span className="hidden sm:inline">Business Suite</span>
                </button>
              )
            )}

            {/* Unified Log out indicator */}
            {(isAdminLoggedIn || isWebBuilderLoggedIn) && (
              <button
                onClick={onLogout}
                title="Cerrar todas las sesiones administrativas"
                className="rounded-full p-2 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600 transition-all cursor-pointer border border-neutral-100"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}

          </div>
        </div>
      </div>
    </nav>
  );
}
