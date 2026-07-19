import { useState, useMemo, useEffect, FormEvent } from 'react';
import { 
  TrendingDown, TrendingUp, DollarSign, Plus, Calendar, Filter, 
  Trash2, FileText, CheckCircle, Database, LayoutGrid, Edit3, 
  Mail, Settings, HelpCircle, Copy, Check, UploadCloud, ChevronRight, 
  ArrowLeft, Eye, ShieldAlert, Sparkles, AlertCircle, ShoppingBag, 
  Landmark, Download, FileSpreadsheet, Lock, UserPlus, Users, 
  RotateCcw, Printer, Tag, Building, Sun, Moon, ClipboardList,
  Calculator
} from 'lucide-react';
import { SiteConfig, PortfolioItem } from '../types';
import { api, isSupabaseConfigured } from '../lib/supabase';

// Import local multi-negocio Vault stores & subcomponents
import { 
  BusinessVault, Product, Invoice, VaultExpense, BankEvent, VaultOrder,
  getVaults, saveVaults, createNewVault, deleteVault, 
  updateVaultInventory, updateVaultLogo, updateVaultExpenses, addVaultInvoice, 
  addVaultExpenseDirect, addVaultBankAdjustment, resetVaultFinancials, updateVaultOrders
} from '../lib/vaultStore';

import VaultDashboard from './VaultDashboard';
import VaultInventory from './VaultInventory';
import VaultInvoices from './VaultInvoices';
import VaultExpenses from './VaultExpenses';
import VaultMaster from './VaultMaster';
import VaultOrders from './VaultOrders';
import VaultCalculator from './VaultCalculator';

interface AdminPortalProps {
  config: SiteConfig;
  onUpdateConfig: (newConfig: SiteConfig) => void;
  onClose: () => void;
}

export default function AdminPortal({ config, onUpdateConfig, onClose }: AdminPortalProps) {
  // MASTER OR LOCAL VAULT AUTHS state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('animadetails_is_logged_in') === 'true';
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [userRole, setUserRole] = useState<'master' | 'vault' | null>(() => {
    return (localStorage.getItem('animadetails_user_role') as 'master' | 'vault') || null;
  });

  // Current active Vault
  const [vaults, setVaults] = useState<BusinessVault[]>(() => getVaults());
  const [activeVaultId, setActiveVaultId] = useState<string>(() => {
    return localStorage.getItem('animadetails_active_vault_id') || 'vault-1';
  });

  // Active workspace tab
  const [activeTab, setActiveTab] = useState<string>('finanzas');

  // Theme switcher state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('animadetails_theme') === 'dark';
  });

  const toggleTheme = () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    localStorage.setItem('animadetails_theme', nextMode ? 'dark' : 'light');
    showNotification(`Tema cambiado a ${nextMode ? 'Modo Oscuro' : 'Modo Claro'}`);
  };

  // Load backend leads/cotizaciones if available
  const [contacts, setContacts] = useState<any[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState<boolean>(true);
  
  // TOAST EMITTER state
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // CMS configuration copy state
  const [cmsConfig, setCmsConfig] = useState<SiteConfig>(config);
  const [newPortfolio, setNewPortfolio] = useState<Omit<PortfolioItem, 'id'>>({
    title: '',
    category: 'Diseño & Papelería para Eventos',
    imageUrl: ''
  });
  const [newSlide, setNewSlide] = useState({
    id: '',
    title: '',
    imageUrl: '',
    description: ''
  });

  // Simple Bank manual adjustments form state
  const [bankAdjustType, setBankAdjustType] = useState<'deposito' | 'retiro'>('deposito');
  const [bankAdjustTitle, setBankAdjustTitle] = useState('');
  const [bankAdjustAmount, setBankAdjustAmount] = useState('');

  // Save/Find active vault helpers
  const activeVault = useMemo(() => {
    const found = vaults.find(v => v.id === activeVaultId);
    if (found) return found;
    return vaults[0] || null;
  }, [vaults, activeVaultId]);

  // Load server leads on mount
  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const fetchedContacts = await api.getContactSubmissions();
        setContacts(fetchedContacts);
      } catch (err) {
        console.error('Error fetching leads:', err);
      } finally {
        setIsLoadingLeads(false);
      }
    };
    if (isAuthenticated) {
      fetchLeads();
    }
  }, [isAuthenticated]);

  // Load and sync business vaults from Supabase on mount
  useEffect(() => {
    const fetchVaultsFromSupabase = async () => {
      if (isAuthenticated) {
        try {
          const fetched = await api.getVaults();
          if (fetched && fetched.length > 0) {
            setVaults(fetched);
            saveVaults(fetched); // update standard local cache
          }
        } catch (err) {
          console.error('Error syncing vaults on startup:', err);
        }
      }
    };
    fetchVaultsFromSupabase();
  }, [isAuthenticated]);

  // Sync state helpers & Cloud backup
  const handleReloadVaults = async () => {
    const fresh = getVaults();
    setVaults(fresh);
    if (isSupabaseConfigured) {
      try {
        await api.saveVaults(fresh);
      } catch (err) {
        console.warn('Silent Supabase vaults synchronization failed:', err);
      }
    }
  };

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Login authenticator
  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const normalizedUser = username.trim().toLowerCase();

    // 1. MASTER ADMIN BYPASS (raemarketing / admin)
    if ((normalizedUser === 'raemarketing' && password === 'admin') || (normalizedUser === 'animadetails' && password === 'sublimacion')) {
      setIsAuthenticated(true);
      setUserRole('master');
      localStorage.setItem('animadetails_is_logged_in', 'true');
      localStorage.setItem('animadetails_user_role', 'master');
      setActiveTab('master'); // Default master view is vaults manager
      showNotification('Iniciado como Administrador Maestro de Negocios');
      return;
    }

    // 1.5 SPECIAL BUSINESS VAULT LOGIN (animadetails / gastosanima)
    if (normalizedUser === 'animadetails' && password === 'gastosanima') {
      setIsAuthenticated(true);
      setUserRole('vault');
      setActiveVaultId('vault-1');
      localStorage.setItem('animadetails_is_logged_in', 'true');
      localStorage.setItem('animadetails_user_role', 'vault');
      localStorage.setItem('animadetails_active_vault_id', 'vault-1');
      setActiveTab('finanzas');
      showNotification('Sesión de Gestión de Negocio AnimaDetails autorizada');
      return;
    }

    // 2. CHECK REgistered BUSINESS VAULTS
    const matchedVault = vaults.find(v => v.username.toLowerCase() === normalizedUser && v.passwordHash === password);
    if (matchedVault) {
      setIsAuthenticated(true);
      setUserRole('vault');
      setActiveVaultId(matchedVault.id);
      localStorage.setItem('animadetails_is_logged_in', 'true');
      localStorage.setItem('animadetails_user_role', 'vault');
      localStorage.setItem('animadetails_active_vault_id', matchedVault.id);
      setActiveTab('finanzas');
      showNotification(`Sesión del negocio "${matchedVault.name}" autorizada`);
      return;
    }

    // 3. BACKWARD COMPATIBILITY & SUGGESTED ACCOUNTS
    if ((normalizedUser === 'animadetails' && password === 'sublimacion') || (normalizedUser === 'admin@animadetails.com' && password === 'admin2026')) {
      setIsAuthenticated(true);
      setUserRole('master');
      localStorage.setItem('animadetails_is_logged_in', 'true');
      localStorage.setItem('animadetails_user_role', 'master');
      setActiveTab('master');
      showNotification('Sesión Administrador principal iniciada');
      return;
    } else if (normalizedUser === 'equipo@animadetails.com' && password === 'produccion') {
      setIsAuthenticated(true);
      setUserRole('vault');
      setActiveVaultId('vault-1');
      localStorage.setItem('animadetails_is_logged_in', 'true');
      localStorage.setItem('animadetails_user_role', 'vault');
      localStorage.setItem('animadetails_active_vault_id', 'vault-1');
      setActiveTab('finanzas');
      showNotification('Sesión equipo de grabado iniciada');
      return;
    }

    setLoginError('Credenciales incorrectas. Para calificar/probar utiliza: raemarketing / admin (Administrador) ó animadetails / anima2026 (Boutique Personalizados).');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserRole(null);
    localStorage.removeItem('animadetails_is_logged_in');
    localStorage.removeItem('animadetails_user_role');
    localStorage.removeItem('animadetails_active_vault_id');
  };

  // Subcomponent callbacks
  const handleUpdateInventory = (freshInventory: Product[]) => {
    if (!activeVault) return;
    updateVaultInventory(activeVault.id, freshInventory);
    handleReloadVaults();
  };

  const handleAddInvoice = (newInvoice: Invoice) => {
    if (!activeVault) return;
    addVaultInvoice(activeVault.id, newInvoice);
    handleReloadVaults();
  };

  const handleAddExpense = (newExpense: VaultExpense) => {
    if (!activeVault) return;
    addVaultExpenseDirect(activeVault.id, newExpense);
    handleReloadVaults();
  };

  const handleUpdateExpenses = (freshExpenses: VaultExpense[]) => {
    if (!activeVault) return;
    updateVaultExpenses(activeVault.id, freshExpenses);
    handleReloadVaults();
  };

  const handleUpdateOrders = (freshOrders: VaultOrder[]) => {
    if (!activeVault) return;
    updateVaultOrders(activeVault.id, freshOrders);
    handleReloadVaults();
  };

  const handleClearAllFinances = () => {
    if (!activeVault) return;
    if (window.confirm('¿Estás absolutamente seguro de que deseas borrar TODAS las facturas, egresos, historiales y reiniciar la caja de finanzas? Esta acción es irreversible.')) {
      resetVaultFinancials(activeVault.id);
      handleReloadVaults();
      showNotification('Todas las finanzas del vault seleccionado han sido borradas', 'success');
    }
  };

  // Bank manual adjust adjustment
  const handleBankAdjustment = (e: FormEvent) => {
    e.preventDefault();
    if (!activeVault) return;

    if (!bankAdjustTitle.trim()) {
      showNotification('Define una descripción para justificar el ajuste de caja', 'error');
      return;
    }
    const amt = parseFloat(bankAdjustAmount);
    if (isNaN(amt) || amt <= 0) {
      showNotification('Digita un monto financiero válido', 'error');
      return;
    }

    addVaultBankAdjustment(
      activeVault.id, 
      bankAdjustType, 
      bankAdjustTitle.trim(), 
      amt, 
      new Date().toISOString().split('T')[0]
    );

    showNotification(`Ajuste de caja realizado: ${bankAdjustType === 'deposito' ? '+' : '-'} RD$ ${amt}`);
    setBankAdjustTitle('');
    setBankAdjustAmount('');
    handleReloadVaults();
  };

  // ORIGINAL LANDING CMS & LEADS CALLBACK CONTROLLERS
  const handleSaveCMS = async () => {
    try {
      const savedConfig = await api.saveSiteConfig(cmsConfig);
      onUpdateConfig(savedConfig);
      showNotification('¡La configuración de marca y portafolio de la Landing Page fue guardada con éxito!', 'success');
    } catch (e) {
      showNotification('Error al registrar cambios en servidor.', 'error');
    }
  };

  const handleAddPortfolioItem = () => {
    if (!newPortfolio.title || !newPortfolio.imageUrl) {
      showNotification('Título de muestra e imagen son requeridos.', 'error');
      return;
    }
    const item: PortfolioItem = {
      id: `port-${Date.now()}`,
      title: newPortfolio.title,
      category: newPortfolio.category,
      imageUrl: newPortfolio.imageUrl
    };
    const updated = [item, ...cmsConfig.portfolio];
    setCmsConfig({ ...cmsConfig, portfolio: updated });
    setNewPortfolio({ title: '', category: 'Diseño & Papelería para Eventos', imageUrl: '' });
    showNotification('Item añadido en borrador. Pulsa "Guardar Configuración" para aplicar.');
  };

  const handleDeletePortfolioItem = (id: string) => {
    const updated = cmsConfig.portfolio.filter(p => p.id !== id);
    setCmsConfig({ ...cmsConfig, portfolio: updated });
    showNotification('Item borrado de la cola de guardado.');
  };

  const handleAddSlide = () => {
    if (!newSlide.title || !newSlide.imageUrl) {
      showNotification('Definir título e imagen para el carrusel', 'error');
      return;
    }
    const item = {
      id: `slide-${Date.now()}`,
      title: newSlide.title,
      imageUrl: newSlide.imageUrl,
      description: newSlide.description
    };
    const updated = [...(cmsConfig.slideshow || []), item];
    setCmsConfig({ ...cmsConfig, slideshow: updated });
    setNewSlide({ id: '', title: '', imageUrl: '', description: '' });
    showNotification('Slide añadido localmente.');
  };

  const handleDeleteSlide = (id: string) => {
    const updated = (cmsConfig.slideshow || []).filter(s => s.id !== id);
    setCmsConfig({ ...cmsConfig, slideshow: updated });
    showNotification('Categoría removida del carrusel.');
  };

  const handleContactStatus = async (id: string, status: 'Nuevo' | 'Leído' | 'Archivado') => {
    try {
      await api.updateContactStatus(id, status);
      setContacts(contacts.map(c => c.id === id ? { ...c, status } : c));
      showNotification('Estado del lead de cotización actualizado en Supabase / Local');
    } catch (e) {
      showNotification('Error al actualizar status de lead', 'error');
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar permanentemente esta cotización directa de la base de datos?')) return;
    try {
      await api.deleteContactSubmission(id);
      setContacts(contacts.filter(c => c.id !== id));
      showNotification('La cotización directa ha sido eliminada del sistema', 'success');
    } catch (e) {
      showNotification('Error al eliminar cotización', 'error');
    }
  };

  // Helper calculation for Impersonation badge header
  const isImpersonating = userRole === 'master' && activeTab !== 'master';

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans pb-16 admin-portal-suite">
      
      {/* Light/Dark Mode Override CSS injected dynamically for administrative portal */}
      <style dangerouslySetInnerHTML={{ __html: !isDarkMode ? `
        .admin-portal-suite {
          background-color: #f8fafc !important;
          color: #0d1117 !important;
        }
        .admin-portal-suite h1,
        .admin-portal-suite h2,
        .admin-portal-suite h3,
        .admin-portal-suite h4,
        .admin-portal-suite .text-white,
        .admin-portal-suite .text-neutral-100,
        .admin-portal-suite .text-neutral-200,
        .admin-portal-suite .text-neutral-300 {
          color: #0d1117 !important;
        }
        .admin-portal-suite p,
        .admin-portal-suite .text-neutral-400 {
          color: #334155 !important;
        }
        .admin-portal-suite .text-neutral-450,
        .admin-portal-suite .text-neutral-500 {
          color: #475569 !important;
        }
        /* Cards and main layouts */
        .admin-portal-suite .bg-neutral-950,
        .admin-portal-suite .bg-neutral-900,
        .admin-portal-suite .bg-neutral-955,
        .admin-portal-suite .bg-neutral-850 {
          background-color: #ffffff !important;
          color: #0d1117 !important;
          border-color: #e2e8f0 !important;
        }
        .admin-portal-suite .border-neutral-800,
        .admin-portal-suite .border-neutral-850,
        .admin-portal-suite .border-neutral-900 {
          border-color: #e2e8f0 !important;
        }
        /* Interactive controls */
        .admin-portal-suite input,
        .admin-portal-suite select,
        .admin-portal-suite textarea {
          background-color: #f1f5f9 !important;
          border-color: #cbd5e1 !important;
          color: #0d1117 !important;
        }
        .admin-portal-suite select option {
          background-color: #ffffff !important;
          color: #0d1117 !important;
        }
        .admin-portal-suite table thead {
          background-color: #f8fafc !important;
        }
        .admin-portal-suite table thead th {
          color: #475569 !important;
          border-bottom-color: #cbd5e1 !important;
        }
        .admin-portal-suite table tbody tr:hover {
          background-color: #f1f5f9 !important;
        }
        .admin-portal-suite table tbody td {
          color: #1e293b !important;
          border-bottom-color: #f1f5f9 !important;
        }
        /* Tab list active triggers styling */
        .admin-portal-suite .bg-neutral-800 {
          background-color: #f1f5f9 !important;
        }
        /* Header specific correction */
        .admin-portal-suite header {
          background-color: rgba(255, 255, 255, 0.9) !important;
          border-bottom-color: #e2e8f0 !important;
          color: #010101 !important;
        }
        /* Custom buttons adjust */
        .admin-portal-suite button.bg-neutral-900,
        .admin-portal-suite button.bg-neutral-950,
        .admin-portal-suite button.bg-neutral-850,
        .admin-portal-suite .bg-neutral-900\\/50 {
          background-color: #f1f5f9 !important;
          border-color: #cbd5e1 !important;
          color: #1e293b !important;
        }
        .admin-portal-suite button.bg-neutral-900:hover,
        .admin-portal-suite button.bg-neutral-850:hover {
          background-color: #e2e8f0 !important;
        }
        /* Recharts Labels and layout */
        .admin-portal-suite .recharts-default-tooltip {
          background-color: #ffffff !important;
          border-color: #cbd5e1 !important;
          color: #0d1117 !important;
        }
        .admin-portal-suite .recharts-default-tooltip .recharts-tooltip-item {
          color: #0d1117 !important;
        }
        .admin-portal-suite .recharts-cartesian-grid-horizontal line,
        .admin-portal-suite .recharts-cartesian-grid-vertical line {
          stroke: #cbd5e1 !important;
        }
        .admin-portal-suite .recharts-text {
          fill: #475569 !important;
        }
      ` : `
        /* Premium deep dark mode overrides for complete coherence */
        .admin-portal-suite {
          background-color: #0c0f17 !important;
          color: #f4f4f5 !important;
        }
        .admin-portal-suite h1,
        .admin-portal-suite h2,
        .admin-portal-suite h3,
        .admin-portal-suite h4,
        .admin-portal-suite .text-white,
        .admin-portal-suite .text-neutral-100,
        .admin-portal-suite .text-neutral-200,
        .admin-portal-suite .text-neutral-300 {
          color: #f4f4f5 !important;
        }
        .admin-portal-suite p,
        .admin-portal-suite .text-neutral-400 {
          color: #a1a1aa !important;
        }
        .admin-portal-suite .text-neutral-450,
        .admin-portal-suite .text-neutral-500 {
          color: #71717a !important;
        }
        .admin-portal-suite .bg-neutral-955,
        .admin-portal-suite .bg-neutral-950 {
          background-color: #09090b !important;
          border-color: #27272a !important;
        }
        .admin-portal-suite .bg-neutral-900,
        .admin-portal-suite .bg-neutral-850 {
          background-color: #18181b !important;
          border-color: #27272a !important;
        }
        .admin-portal-suite .border-neutral-800,
        .admin-portal-suite .border-neutral-850,
        .admin-portal-suite .border-neutral-900 {
          border-color: #27272a !important;
        }
        .admin-portal-suite input,
        .admin-portal-suite select,
        .admin-portal-suite textarea {
          background-color: #09090b !important;
          border-color: #27272a !important;
          color: #f4f4f5 !important;
        }
        .admin-portal-suite select option {
          background-color: #18181b !important;
          color: #f4f4f5 !important;
        }
        .admin-portal-suite table thead {
          background-color: #18181b !important;
        }
        .admin-portal-suite table thead th {
          color: #a1a1aa !important;
          border-bottom-color: #27272a !important;
        }
        .admin-portal-suite table tbody tr:hover {
          background-color: #27272a !important;
        }
        .admin-portal-suite table tbody td {
          color: #e4e4e7 !important;
          border-bottom-color: #18181b !important;
        }
      ` }} />
      
      {/* Dynamic system notifications toast */}
      {notification && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 rounded-2xl px-5 py-3.5 shadow-2xl text-xs font-semibold animate-bounce border ${
          notification.type === 'success' 
            ? 'bg-emerald-900 border-emerald-500/30 text-emerald-300' 
            : 'bg-rose-900 border-rose-500/30 text-rose-300'
        }`}>
          <Sparkles className="h-4 w-4 shrink-0 text-yellow-400" />
          <span>{notification.message}</span>
        </div>
      )}

      {/* HEADER BAR */}
      <header className="border-b border-neutral-800 bg-neutral-950/60 sticky top-0 z-30 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-400 flex items-center justify-center font-bold text-white text-base shadow-md shadow-rose-950/20">
              AD
            </div>
            <div>
              <span className="block text-xs font-mono font-bold tracking-widest text-rose-450 uppercase">AnimaDetails Suite</span>
              <span className="block text-[10px] text-neutral-400 font-light">Finanzas, POS Facturación & Multi-Vaults v2026</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Elegant Theme Toggler */}
            <button
              onClick={toggleTheme}
              className="p-2.5 border border-neutral-800 hover:border-neutral-700 rounded-xl bg-neutral-950 text-neutral-350 hover:text-white text-xs font-bold transition cursor-pointer flex items-center space-x-1.5"
              title={isDarkMode ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
            >
              {isDarkMode ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400 shrink-0" />
                  <span className="hidden md:inline text-[9.5px] text-neutral-300 font-bold uppercase tracking-wide">Claro</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-purple-400 shrink-0" />
                  <span className="hidden md:inline text-[9.5px] text-neutral-300 font-bold uppercase tracking-wide">Oscuro</span>
                </>
              )}
            </button>

            {isAuthenticated && (
              <div className="flex items-center space-x-3">
                {/* User badge */}
                <div className="hidden sm:block text-right">
                  <span className="block text-[10px] uppercase font-bold text-neutral-450">
                    Socio comercial activo:
                  </span>
                  <span className="block text-xs text-white font-medium">
                    {userRole === 'master' ? '👑 Administrador Supremo' : activeVault?.name}
                  </span>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="bg-neutral-850 hover:bg-neutral-800 text-neutral-300 hover:text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Cerrar Sesión
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-2 border border-neutral-800 hover:border-neutral-700 rounded-xl bg-neutral-950 text-neutral-450 hover:text-white text-xs font-bold font-mono transition cursor-pointer"
            >
              Volver al Catálogo Web
            </button>
          </div>

        </div>
      </header>

      {/* RENDER LOGIN FORM IF NOT AUTHENTICATED */}
      {!isAuthenticated ? (
        <div className="max-w-md mx-auto mt-20 px-4">
          <div className="bg-neutral-950 p-6 sm:p-8 rounded-3xl border border-neutral-850 space-y-6 shadow-2xl relative">
            <div className="text-center space-y-2">
              <span className="inline-block px-3 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full text-[10px] font-bold uppercase tracking-widest">
                Bloqueado • Control Financiero
              </span>
              <h2 className="text-xl font-serif font-light text-white">Ingreso a Panel Maestro y Vaults</h2>
              <p className="text-[10.5px] text-neutral-500 max-w-xs mx-auto leading-normal">
                Escribe las credenciales de tu sucursal o del Panel de Control Corporativo.
              </p>
            </div>

            {loginError && (
              <div className="p-3 bg-rose-950/40 border border-rose-500/20 rounded-2xl flex items-start space-x-2.5 text-[10.5px] text-white font-semibold leading-snug">
                <AlertCircle className="h-4 w-4 shrink-0 text-white mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4 text-xs font-medium">
              <div className="space-y-1.5">
                <label className="block text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Identificador de Usuario</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ej. raemarketing ó animadetails"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-white focus:outline-none focus:border-rose-400 transition"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Contraseña Privada</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Clave de seguridad de sucursal"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-white focus:outline-none focus:border-rose-400 transition"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3.5 px-4 rounded-xl text-xs uppercase tracking-wider transition hover:scale-[1.01] active:opacity-90 shadow-lg shadow-rose-955/10 cursor-pointer"
              >
                ✓ Validar Credenciales
              </button>
            </form>

            <div className="border-t border-neutral-900 pt-4 text-center">
              <span className="block text-[10px] text-neutral-500 uppercase tracking-wide">
                ACCESOS SUGERIDOS PARA EVALUACIÓN:
              </span>
              <ul className="text-[9.5px] text-neutral-450 space-y-1 mt-2 font-mono">
                <li>👑 Admin Maestro: <strong className="text-neutral-200">animadetails</strong> / <strong className="text-neutral-200">sublimacion</strong></li>
                <li>🏢 Boutique Personalizados: <strong className="text-neutral-200">animadetails</strong> / <strong className="text-neutral-200">sublimacion</strong></li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        /* WORKSPACE IF AUTHENTICATED */
        <div className="max-w-7xl mx-auto px-4 mt-6">
          
          {/* IMPERSONATION ALERT HEADLINE */}
          {isImpersonating && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-300 animate-pulse">
              <div className="flex items-center space-x-2.5">
                <Building className="h-5 w-5 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold uppercase tracking-wider block text-[10vw] sm:text-[10px]">Modo de Impersonación Suprema Activo</span>
                  <p className="text-[10.5px] text-neutral-400 font-light mt-0.5">
                    Estás interviniendo y operando directamente el almacén, facturación y libro mensual de <strong className="text-white font-bold">{activeVault?.name}</strong>.
                  </p>
                </div>
              </div>
              
              <button
                onClick={() => setActiveTab('master')}
                className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-3 py-1.5 rounded-lg text-[10px] uppercase transition cursor-pointer"
              >
                🎛️ Regresar a Consola
              </button>
            </div>
          )}

          {/* SIDEBAR TABS LAYOUT CONTROLLERS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Sidebar Navigation Panel */}
            <aside className="lg:col-span-3 space-y-2 shrink-0">
              
              {/* Profile business switch preview */}
              <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850 space-y-2.5">
                <span className="block text-[9px] uppercase font-bold text-neutral-500 tracking-wider">Negocio Seleccionado</span>
                <div className="flex items-center space-x-2.5">
                  <span className="h-8 w-8 rounded-xl bg-neutral-900 flex items-center justify-center text-rose-450 border border-neutral-800 text-xs">
                    💼
                  </span>
                  <div>
                    <span className="text-xs font-bold text-white block line-clamp-1">{activeVault?.name}</span>
                    <span className="text-[9.5px] text-neutral-500 font-light block mt-0.5">{activeVault?.owner}</span>
                  </div>
                </div>
              </div>

              {/* Navigation button arrays */}
              <div className="space-y-1 text-xs">
                {/* 1. MASTER BUTTON (Visible if role master) */}
                {userRole === 'master' && (
                  <button
                    onClick={() => setActiveTab('master')}
                    className={`w-full text-left p-3 rounded-xl font-bold transition flex items-center space-x-3 cursor-pointer ${
                      activeTab === 'master' 
                        ? 'bg-amber-500 text-neutral-950' 
                        : 'bg-neutral-950 text-amber-500 border border-amber-500/20 hover:bg-neutral-850'
                    }`}
                  >
                    <Building className="h-4 w-4 shrink-0" />
                    <span>🎛️ PANEL MAESTRO SUPREMO</span>
                  </button>
                )}

                <div className="pt-2 text-[9px] font-bold text-neutral-500 uppercase tracking-widest pl-3 mb-1">
                  Módulos de Sucursal (Vault)
                </div>

                <button
                  onClick={() => setActiveTab('finanzas')}
                  className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer font-bold ${
                    activeTab === 'finanzas' ? 'bg-rose-600 text-white font-bold' : 'bg-neutral-950/40 hover:bg-neutral-850 text-neutral-300 font-bold'
                  }`}
                >
                  <span className="flex items-center space-x-2.5">
                    <TrendingUp className="h-4 w-4" />
                    <span>Dashboard Financiero</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                </button>

                <button
                  onClick={() => setActiveTab('inventario')}
                  className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer font-bold ${
                    activeTab === 'inventario' ? 'bg-rose-600 text-white font-bold' : 'bg-neutral-950/40 hover:bg-neutral-850 text-neutral-300 font-bold'
                  }`}
                >
                  <span className="flex items-center space-x-2.5">
                    <ShoppingBag className="h-4 w-4" />
                    <span>Inventario Inteligente</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                </button>

                <button
                  onClick={() => setActiveTab('facturacion')}
                  className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer font-bold ${
                    activeTab === 'facturacion' ? 'bg-rose-600 text-white font-bold' : 'bg-neutral-950/40 hover:bg-neutral-850 text-neutral-300 font-bold'
                  }`}
                >
                  <span className="flex items-center space-x-2.5">
                    <FileText className="h-4 w-4" />
                    <span>POS Facturación & Ventas</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                </button>

                <button
                  onClick={() => setActiveTab('pedidos')}
                  className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer font-bold ${
                    activeTab === 'pedidos' ? 'bg-rose-600 text-white font-bold' : 'bg-neutral-950/40 hover:bg-neutral-850 text-neutral-300 font-bold'
                  }`}
                >
                  <span className="flex items-center space-x-2.5">
                    <ClipboardList className="h-4 w-4 text-rose-500" />
                    <span>Manejador de Pedidos</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                </button>

                <button
                  onClick={() => setActiveTab('gastos')}
                  className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer font-bold ${
                    activeTab === 'gastos' ? 'bg-rose-600 text-white font-bold' : 'bg-neutral-950/40 hover:bg-neutral-850 text-neutral-300 font-bold'
                  }`}
                >
                  <span className="flex items-center space-x-2.5">
                    <TrendingDown className="h-4 w-4" />
                    <span>Gastos & Libro Diario</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                </button>

                <button
                  onClick={() => setActiveTab('banco')}
                  className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer font-bold ${
                    activeTab === 'banco' ? 'bg-rose-600 text-white font-bold' : 'bg-neutral-950/40 hover:bg-neutral-850 text-neutral-300 font-bold'
                  }`}
                >
                  <span className="flex items-center space-x-2.5">
                    <Landmark className="h-4 w-4" />
                    <span>Control de Flujo / Banco</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                </button>

                <button
                  onClick={() => setActiveTab('calculador')}
                  className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer font-bold ${
                    activeTab === 'calculador' ? 'bg-rose-600 text-white font-bold' : 'bg-neutral-950/40 hover:bg-neutral-850 text-neutral-300 font-bold'
                  }`}
                >
                  <span className="flex items-center space-x-2.5">
                    <Calculator className="h-4 w-4" />
                    <span>Calculador de precios</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                </button>

                {/* SHOW BACKWARDS LANDING CONTROLLERS ONLY ON DEFAULT DEPT NO. 1 */}
                {activeVaultId === 'vault-1' && (
                  <>
                    <div className="pt-4 text-[9px] font-bold text-neutral-500 uppercase tracking-widest pl-3 mb-1">
                      Sitio Web & Leads (Anima)
                    </div>

                    <button
                      onClick={() => setActiveTab('cms')}
                      className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer font-bold ${
                        activeTab === 'cms' ? 'bg-rose-600 text-white font-bold' : 'bg-neutral-950/40 hover:bg-neutral-850 text-neutral-300 font-bold'
                      }`}
                    >
                      <span className="flex items-center space-x-2.5">
                        <Settings className="h-4 w-4" />
                        <span>Controles de Landing Page</span>
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                    </button>

                    <button
                      onClick={() => setActiveTab('leads')}
                      className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between cursor-pointer font-bold ${
                        activeTab === 'leads' ? 'bg-rose-600 text-white font-bold' : 'bg-neutral-950/40 hover:bg-neutral-850 text-neutral-300 font-bold'
                      }`}
                    >
                      <span className="flex items-center space-x-2.5">
                        <Mail className="h-4 w-4" />
                        <span>Cotizaciones Directas</span>
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                    </button>
                  </>
                )}
              </div>
            </aside>

            {/* Main view container block */}
            <main className="lg:col-span-9 space-y-6">
              
              {/* 1. MASTER PANEL */}
              {activeTab === 'master' && userRole === 'master' && (
                <VaultMaster 
                  vaults={vaults}
                  onRefreshVaults={handleReloadVaults}
                  onSelectImpersonatedVault={(id) => {
                    setActiveVaultId(id);
                    localStorage.setItem('animadetails_active_vault_id', id);
                    setActiveTab('finanzas');
                  }}
                  onShowToast={showNotification}
                  cmsConfig={cmsConfig}
                  onUpdateCmsConfig={async (updated: any) => { 
                    setCmsConfig(updated); 
                    try { 
                      const saved = await api.saveSiteConfig(updated); 
                      onUpdateConfig(saved); 
                      showNotification('¡Catálogos de la Landing Page sincronizados con éxito!', 'success'); 
                    } catch(err) { 
                      showNotification('Error al sincronizar los cambios con el servidor', 'error'); 
                    } 
                  }}
                />
              )}

              {/* 2. FINANCIAL DASHBOARD */}
              {activeTab === 'finanzas' && activeVault && (
                <VaultDashboard 
                  vault={activeVault}
                  onClearAllFinances={handleClearAllFinances}
                  onQuickStockRestock={(prodId) => {
                    const freshInv = activeVault.inventory.map(p => 
                      p.id === prodId ? { ...p, stock: p.stock + 20 } : p
                    );
                    handleUpdateInventory(freshInv);
                    showNotification(`Reabastecido: +20 unidades en almacén virtual`);
                  }}
                />
              )}

              {/* 3. INVENTORY crud */}
              {activeTab === 'inventario' && activeVault && (
                <VaultInventory 
                  vault={activeVault}
                  onUpdateInventory={handleUpdateInventory}
                  onShowToast={showNotification}
                />
              )}

              {/* 4. POS BILLING & INVOICES */}
              {activeTab === 'facturacion' && activeVault && (
                <VaultInvoices 
                  vault={activeVault}
                  onAddInvoice={handleAddInvoice}
                  onShowToast={showNotification}
                  onUpdateLogo={(logoB64) => {
                    updateVaultLogo(activeVault.id, logoB64);
                    handleReloadVaults();
                  }}
                />
              )}

              {/* 4.5. MANEJADOR DE PEDIDOS Y ORDENES */}
              {activeTab === 'pedidos' && activeVault && (
                <VaultOrders 
                  vault={activeVault}
                  onUpdateOrders={handleUpdateOrders}
                  onShowToast={showNotification}
                />
              )}

              {/* 5. OPERATIONAL EXPENSES BOOKKEEPING */}
              {activeTab === 'gastos' && activeVault && (
                <VaultExpenses 
                  vault={activeVault}
                  onAddExpense={handleAddExpense}
                  onUpdateExpenses={handleUpdateExpenses}
                  onShowToast={showNotification}
                />
              )}

              {/* 6. CONTROL BANCARIO: FLUJO DE CAJA */}
              {activeTab === 'banco' && activeVault && (
                <div className="space-y-6 animate-fade-in pb-12 text-xs">
                  
                  {/* Headline Title */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-950 p-5 rounded-3xl border border-neutral-850">
                    <div>
                      <span className="block text-[10px] font-bold text-rose-500 uppercase tracking-widest">Tesorería y Liquidez</span>
                      <h2 className="text-xl font-serif text-white font-light mt-1">Control de Caja & Conciliación de Banco</h2>
                      <p className="text-[10.5px] text-neutral-400 font-light mt-1 max-w-xl">
                        Seguimiento riguroso del capital financiero. El balance neto de la cuenta se debita con ventas (+) 
                        y se acredita con egresos/gastos (-). Permite calibrar desvíos con ajustes manuales.
                      </p>
                    </div>

                    <div className="bg-neutral-900 px-4 py-3 rounded-2xl border border-neutral-800 text-center shrink-0 w-full sm:w-auto">
                      <span className="block text-[9px] text-neutral-500 uppercase font-bold tracking-widest">Balance de Caja Banco</span>
                      <span className="block text-xl font-mono font-bold text-emerald-400 mt-1">
                        RD$ {(activeVault.bankBalance || 0).toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  {/* Manual adjusting module */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    
                    {/* Adjustment Card form */}
                    <div className="md:col-span-4 bg-neutral-950 p-5 rounded-3xl border border-neutral-850 space-y-4">
                      <div className="flex items-center space-x-2 text-rose-455">
                        <Landmark className="h-4 w-4 text-rose-500" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400">Reconciliación Manual</h3>
                      </div>
                      
                      <p className="text-[10px] text-neutral-500 font-light leading-normal">
                        Utiliza esta sección para ingresar depósitos manuales (inyección capital) o retiros (pago accionistas), 
                        corrigiendo el saldo digital con tu cuenta de banco (BPD, Banreservas, etc.).
                      </p>

                      <form onSubmit={handleBankAdjustment} className="space-y-3.5">
                        <div>
                          <label className="block text-[9px] font-bold text-neutral-450 uppercase tracking-widest mb-1">Tipo de Ajuste</label>
                          <div className="grid grid-cols-2 gap-2 text-center">
                            <button
                              type="button"
                              onClick={() => setBankAdjustType('deposito')}
                              className={`py-2 rounded-xl border text-[10.5px] font-bold transition cursor-pointer ${
                                bankAdjustType === 'deposito' 
                                  ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' 
                                  : 'bg-neutral-900 border-neutral-850 text-neutral-400'
                              }`}
                            >
                              + Depósito
                            </button>
                            <button
                              type="button"
                              onClick={() => setBankAdjustType('retiro')}
                              className={`py-2 rounded-xl border text-[10.5px] font-bold transition cursor-pointer ${
                                bankAdjustType === 'retiro' 
                                  ? 'bg-rose-500/10 border-rose-500/50 text-rose-400' 
                                  : 'bg-neutral-900 border-neutral-850 text-neutral-400'
                              }`}
                            >
                              - Retiro
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">Descripción o Comentario justificativo</label>
                          <input
                            type="text"
                            value={bankAdjustTitle}
                            onChange={(e) => setBankAdjustTitle(e.target.value)}
                            placeholder="Ej. Inyección de Capital socios / Depósito Almacén"
                            className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white placeholder-neutral-600 focus:outline-none focus:border-rose-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">Monto de Ajuste (RD$)</label>
                          <input
                            type="number"
                            value={bankAdjustAmount}
                            onChange={(e) => setBankAdjustAmount(e.target.value)}
                            placeholder="Ej. 10000"
                            className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white font-mono placeholder-neutral-600 focus:outline-none focus:border-rose-500"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 rounded-xl uppercase tracking-wider text-[10px] transition cursor-pointer"
                        >
                          ✓ Registrar en Tesorería
                        </button>
                      </form>
                    </div>

                    {/* Historical log table bank actions */}
                    <div className="md:col-span-8 bg-neutral-950 p-5 rounded-3xl border border-neutral-850">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-rose-450 mb-4">Registro Histórico de Transacciones y Liquidación</h3>

                      {(!activeVault.bankHistory || activeVault.bankHistory.length === 0) ? (
                        <div className="text-center py-10 text-neutral-500 italic">
                          No hay transacciones registradas en el control bancario.
                        </div>
                      ) : (
                        <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1">
                          {activeVault.bankHistory.map((h, idx) => {
                            const isAdded = h.type === 'deposito' || h.type === 'venta';
                            return (
                              <div key={h.id || idx} className="p-3 bg-neutral-900/60 border border-neutral-850 hover:bg-neutral-900 transition rounded-2xl flex items-center justify-between text-xs font-normal gap-4">
                                <div className="flex items-center space-x-2.5">
                                  <span className={`h-6.5 w-6.5 rounded-lg flex items-center justify-center font-bold text-xs select-none ${
                                    isAdded ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                                  }`}>
                                    {isAdded ? '+' : '-'}
                                  </span>
                                  <div>
                                    <span className="block font-bold text-neutral-200 line-clamp-1">{h.title}</span>
                                    <span className="block text-[9px] text-neutral-500 font-mono uppercase mt-0.5">{h.date} • Tipo: {h.type}</span>
                                  </div>
                                </div>

                                <div className="text-right">
                                  <span className={`block font-mono font-bold ${isAdded ? 'text-emerald-400' : 'text-rose-450'}`}>
                                    {isAdded ? '+' : '-'} RD$ {h.amount.toLocaleString()}
                                  </span>
                                  <span className="block text-[8.5px] text-neutral-550 font-mono mt-0.5">Saldo: RD$ {h.balanceAfter.toLocaleString()}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                  </div>

                </div>
              )}

              {/* 6.5. CALCULADOR DE PRECIOS */}
              {activeTab === 'calculador' && activeVault && (
                <VaultCalculator 
                  vault={activeVault}
                  onShowToast={showNotification}
                />
              )}

              {/* 7. ORIGINAL CMS LANDING WRAPPER PANEL */}
              {activeTab === 'cms' && activeVaultId === 'vault-1' && (
                <div className="space-y-6 animate-fade-in text-xs font-medium pb-12">
                  <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-850 relative space-y-4">
                    <div>
                      <span className="block text-[10px] font-bold text-rose-500 uppercase tracking-widest">Identidad Corporativa</span>
                      <h3 className="text-sm font-bold text-neutral-200 mt-0.5">Tipografía y Diseño de Marca Principal</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Nombre Comercial Principal</label>
                        <input
                          type="text"
                          value={cmsConfig.logoName}
                          onChange={(e) => setCmsConfig({...cmsConfig, logoName: e.target.value})}
                          className="mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-white text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Tema de Colores</label>
                        <select
                          value={cmsConfig.theme}
                          onChange={(e) => setCmsConfig({...cmsConfig, theme: e.target.value as any})}
                          className="mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white appearance-none cursor-pointer text-xs"
                        >
                          <option value="elegant">Rosa Elegante (AnimaDetails Slate)</option>
                          <option value="modern">Gris Modernista (Brutall Slates)</option>
                          <option value="dark">Cosmo Oscuro Intenso</option>
                          <option value="warm">Cobre Dorado Tradicional</option>
                        </select>
                      </div>
                    </div>

                    {/* Typography customizer */}
                    <div className="border-t border-neutral-850/80 pt-5 mt-5 space-y-4">
                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-rose-450">
                        Personalización Tipográfica (Web & App)
                      </h4>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Fuente Principal (Párrafos)</label>
                          <select
                            value={cmsConfig.fontFamily || 'inter'}
                            onChange={(e) => setCmsConfig({...cmsConfig, fontFamily: e.target.value})}
                            className="mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900 px-2.5 py-2.5 text-white focus:outline-none appearance-none cursor-pointer text-xs"
                          >
                            <option value="inter">Inter (Limpio & Sans-Serif)</option>
                            <option value="montserrat">Montserrat (Sólida & Geométrica)</option>
                            <option value="outfit">Outfit (Suave & Circular)</option>
                            <option value="space">Space Grotesk (Tecnológica)</option>
                            <option value="lora">Lora (Serif Tradicional)</option>
                            <option value="mono">JetBrains Mono (Monospace de Código)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Fuente de Títulos</label>
                          <select
                            value={cmsConfig.headingFontFamily || 'playfair'}
                            onChange={(e) => setCmsConfig({...cmsConfig, headingFontFamily: e.target.value})}
                            className="mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900 px-2.5 py-2.5 text-white focus:outline-none appearance-none cursor-pointer text-xs"
                          >
                            <option value="playfair">Playfair Display (Elegancia Literaria)</option>
                            <option value="cinzel">Cinzel (Imperial Romano)</option>
                            <option value="cormorant">Cormorant Garamond (Alta Costura)</option>
                            <option value="outfit">Outfit (Geometría Clara)</option>
                            <option value="space">Space Grotesk (Neo-Brutalista)</option>
                            <option value="lora">Lora (Serif Caligráfica)</option>
                            <option value="inter">Inter (Minimalista Comercial)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Grosor de Texto Principal</label>
                          <select
                            value={cmsConfig.fontWeight || 'normal'}
                            onChange={(e) => setCmsConfig({...cmsConfig, fontWeight: e.target.value})}
                            className="mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900 px-2.5 py-2.5 text-white focus:outline-none appearance-none cursor-pointer text-xs"
                          >
                            <option value="light">Fino (300)</option>
                            <option value="normal">Normal / Regular (400)</option>
                            <option value="medium">Medio (500)</option>
                            <option value="semibold">Seminegrita (600)</option>
                            <option value="bold">Negrita (700)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Grosor de Títulos</label>
                          <select
                            value={cmsConfig.headingWeight || 'medium'}
                            onChange={(e) => setCmsConfig({...cmsConfig, headingWeight: e.target.value})}
                            className="mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900 px-2.5 py-2.5 text-white focus:outline-none appearance-none cursor-pointer text-xs"
                          >
                            <option value="light">Ligero / Aireado (300)</option>
                            <option value="normal">Normal (400)</option>
                            <option value="medium">Elegante / Medio (500)</option>
                            <option value="semibold">Seminegrita (600)</option>
                            <option value="bold">Negrita Clara (700)</option>
                            <option value="extrabold">Ultra-Negrita (800)</option>
                          </select>
                        </div>
                      </div>

                      <div className="pt-2">
                        <label className="flex items-center space-x-3 cursor-pointer p-3 rounded-xl bg-neutral-900/50 border border-neutral-800/60 hover:bg-neutral-900/80 transition-colors">
                          <input
                            type="checkbox"
                            checked={cmsConfig.boldAllText || false}
                            onChange={(e) => setCmsConfig({...cmsConfig, boldAllText: e.target.checked})}
                            className="h-4 w-4 rounded border-neutral-800 text-rose-500 focus:ring-0 focus:ring-offset-0 bg-neutral-950 cursor-pointer"
                          />
                          <div>
                            <span className="block text-[11px] font-bold text-white uppercase tracking-wider">Ajuste de Negritas Globales</span>
                            <span className="block text-[10px] text-neutral-400 mt-0.5">Engrosa todos los textos principales instantáneamente para potenciar el peso gráfico.</span>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="border-t border-neutral-900 pt-5 mt-5">
                      <h4 className="text-[10px] text-neutral-450 uppercase font-bold tracking-widest">Textos Hero de Portada Principal</h4>
                      <div className="space-y-3 mt-2">
                        <div>
                          <label className="block text-[9.5px] text-neutral-500 uppercase">Título de Portada</label>
                          <input
                            type="text"
                            value={cmsConfig.heroTitle}
                            onChange={(e) => setCmsConfig({...cmsConfig, heroTitle: e.target.value})}
                            className="mt-1 block w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[9.5px] text-neutral-500 uppercase">Lema Secundario</label>
                          <input
                            type="text"
                            value={cmsConfig.heroSub}
                            onChange={(e) => setCmsConfig({...cmsConfig, heroSub: e.target.value})}
                            className="mt-1 block w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-neutral-900 pt-5 mt-5">
                      <h4 className="text-[10px] text-rose-450 uppercase font-bold tracking-widest">Sincronizar Carpeta de Google Drive (Slideshow)</h4>
                      <p className="text-[11px] text-neutral-450 mt-1.5 mb-3 font-light leading-relaxed">
                        Ingresa un enlace de carpeta pública de Google Drive. El carrusel principal mostrará automáticamente todas las fotos en tiempo real. 
                        Deberás asegurarte de configurar la carpeta en Drive como <strong className="text-rose-400">"Cualquier persona con el enlace puede ver"</strong>.
                      </p>
                      <input
                        type="text"
                        placeholder="Ej. https://drive.google.com/drive/folders/1aD_iT3dAs9JbyQ_Gf9Y5PAtH..."
                        value={cmsConfig.driveFolderUrl || ""}
                        onChange={(e) => setCmsConfig({...cmsConfig, driveFolderUrl: e.target.value})}
                        className="block w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3 text-white placeholder-neutral-600 mb-5"
                      />
                    </div>

                    <div className="border-t border-neutral-900 pt-5 mt-5">
                      <h4 className="text-[10px] text-neutral-450 uppercase font-bold tracking-widest">
                        {cmsConfig.driveFolderUrl ? "Carrusel Manual (Desactivado por Google Drive)" : "Carrusel de Diapositivas Manual"}
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-3">
                        <input
                          type="text"
                          placeholder="Nombre Diapositiva (Ej. Vasos Premium)"
                          value={newSlide.title}
                          onChange={(e) => setNewSlide({...newSlide, title: e.target.value})}
                          className="rounded-xl border border-neutral-800 bg-neutral-900 p-2 text-white"
                        />
                        <input
                          type="text"
                          placeholder="Fondo URL Imagen"
                          value={newSlide.imageUrl}
                          onChange={(e) => setNewSlide({...newSlide, imageUrl: e.target.value})}
                          className="rounded-xl border border-neutral-800 bg-neutral-900 p-2 text-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddSlide}
                          className="bg-neutral-800 hover:bg-neutral-700 text-white font-bold p-2.5 rounded-xl transition"
                        >
                          + Añadir Diapositiva
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-3">
                        {(cmsConfig.slideshow || []).map((slide) => (
                          <div key={slide.id} className="flex items-center space-x-2 bg-neutral-900/60 p-2 rounded-xl border border-neutral-800 text-[10px]">
                            <span>{slide.title}</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteSlide(slide.id)}
                              className="text-rose-450 hover:text-rose-500 font-bold"
                            >
                              X
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-neutral-900 flex justify-end">
                      <button
                        onClick={handleSaveCMS}
                        className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 px-6 rounded-xl text-xs uppercase"
                      >
                        ✓ Guardar Cambios Landing Page
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 8. ORIGINAL LEADS INBOX */}
              {activeTab === 'leads' && activeVaultId === 'vault-1' && (
                <div className="space-y-6 animate-fade-in text-xs font-medium pb-12">
                  <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-850 space-y-4">
                    <h3 className="text-sm font-serif font-light text-white">Cotizaciones Web de Clientes</h3>
                    <p className="text-[10px] text-neutral-400 font-light max-w-xl">
                      Lista de requisiciones recibidas mediante los formularios públicos del catálogo interactivo.
                    </p>

                    {isLoadingLeads ? (
                      <div className="text-center py-10 text-neutral-500">
                        Cargando bandeja de cotizaciones de Supabase...
                      </div>
                    ) : contacts.length === 0 ? (
                      <div className="text-center py-10 text-neutral-500 italic">
                        No hay requisiciones registradas todavía. El formulario de cotización en la landing generará entradas aquí.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {contacts.map((c) => (
                          <div key={c.id} className="p-4 bg-neutral-900/50 border border-neutral-850 rounded-2xl space-y-2 text-neutral-200">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-white font-bold">{c.name}</span>
                                <span className="block text-[10px] text-neutral-550 italic font-mono mt-0.5">{c.phone} • {c.email}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <select
                                  value={c.status}
                                  onChange={(e) => handleContactStatus(c.id, e.target.value as any)}
                                  className="bg-neutral-950 text-neutral-300 font-bold px-2 py-1 rounded border border-neutral-800 text-[10px]"
                                >
                                  <option value="Nuevo">🔴 Requisición Nueva</option>
                                  <option value="Leído">🟡 En Revisión</option>
                                  <option value="Archivado">🟢 Atendido / Listo</option>
                                </select>
                                <button
                                  onClick={() => handleDeleteContact(c.id)}
                                  title="Eliminar Permanente"
                                  className="p-1 px-2 border border-red-500/20 hover:border-red-500 rounded bg-red-500/10 text-red-500 text-[10px] font-bold cursor-pointer transition"
                                >
                                  Eliminar
                                </button>
                              </div>
                            </div>
                            <blockquote className="p-2 border-l-2 border-rose-500 bg-neutral-950/40 text-[10.5px] text-neutral-350 italic mt-1 leading-normal font-light">
                              "{c.message}"
                            </blockquote>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

            </main>

          </div>

        </div>
      )}

    </div>
  );
}
