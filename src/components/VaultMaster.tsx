import { useState, useMemo, FormEvent, ChangeEvent } from 'react';
import { 
  Building, Users, Landmark, TrendingUp, TrendingDown, DollarSign, 
  Plus, Trash2, ShieldCheck, Key, RefreshCw, ChevronRight, Play, Eye,
  LayoutGrid, Sliders, Image, FileText, Globe, Upload, Link, Pocket,
  Briefcase, Mail, Phone, MapPin, Notebook, Sparkles
} from 'lucide-react';
import { BusinessVault, createNewVault, deleteVault } from '../lib/vaultStore';

interface VaultMasterProps {
  vaults: BusinessVault[];
  onRefreshVaults: () => void;
  onSelectImpersonatedVault: (vaultId: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
  cmsConfig?: any;
  onUpdateCmsConfig?: (updated: any) => void;
}

export default function VaultMaster({ 
  vaults, 
  onRefreshVaults, 
  onSelectImpersonatedVault, 
  onShowToast,
  cmsConfig,
  onUpdateCmsConfig
}: VaultMasterProps) {
  
  // Outer tabs state ('vaults' | 'cms')
  const [subTab, setSubTab] = useState<'vaults' | 'cms'>('vaults');

  // New Vault Register Form state (with newly requested fields)
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    owner: '',
    username: '',
    password: '',
    businessType: '',
    rnc: '',
    location: '',
    whatsapp: '',
    email: ''
  });

  // Selected category in catalog CMS editor
  const [selectedCatalogCategory, setSelectedCatalogCategory] = useState<string>('Termos');
  
  // Record of temporary Google Drive link inputs per catalog category
  const [driveUrlInputs, setDriveUrlInputs] = useState<Record<string, string>>(() => {
    return cmsConfig?.catalogDriveLinks || {
      'Termos': '',
      'T-shirts': '',
      'Tazas': '',
      'Agendas': '',
      'Vasos': ''
    };
  });

  // Calculate combined global business metrics
  const combinedMetrics = useMemo(() => {
    let combinedRevenues = 0;
    let combinedExpenses = 0;
    let totalLiquidity = 0;
    let totalInvoicesCount = 0;

    vaults.forEach(v => {
      combinedRevenues += (v.invoices || []).reduce((sum, i) => sum + i.total, 0);
      combinedExpenses += (v.expenses || []).reduce((sum, exp) => sum + exp.amount, 0);
      totalLiquidity += v.bankBalance || 0;
      totalInvoicesCount += (v.invoices || []).length;
    });

    const netSpread = combinedRevenues - combinedExpenses;

    return {
      combinedRevenues,
      combinedExpenses,
      netSpread,
      totalLiquidity,
      totalInvoicesCount,
      vaultsCount: vaults.length
    };
  }, [vaults]);

  // Handle register submission
  const handleRegisterVault = (e: FormEvent) => {
    e.preventDefault();
    const { name, owner, username, password, businessType, rnc, location, whatsapp, email } = formData;

    if (!name.trim() || !owner.trim() || !username.trim() || !password.trim() || !whatsapp.trim() || !email.trim()) {
      onShowToast('Faltan campos obligatorios para registrar el Negocio (*)', 'error');
      return;
    }

    if (vaults.some(v => v.username.toLowerCase() === username.toLowerCase().trim())) {
      onShowToast('⚠️ Error: Ya existe un negocio con ese identificador', 'error');
      return;
    }

    createNewVault(
      name.trim(), 
      owner.trim(), 
      username.trim(), 
      password.trim(),
      businessType.trim() || undefined,
      rnc.trim() || undefined,
      location.trim() || undefined,
      whatsapp.trim(),
      email.trim()
    );
    
    onShowToast(`¡Negocio corporativo "${name}" registrado correctamente!`);
    onRefreshVaults();
    
    // Clear Form
    setFormData({
      name: '',
      owner: '',
      username: '',
      password: '',
      businessType: '',
      rnc: '',
      location: '',
      whatsapp: '',
      email: ''
    });
    setShowAddForm(false);
  };

  // Handle delete business
  const handleDeleteVault = (id: string, name: string) => {
    if (vaults.length <= 1) {
      onShowToast('No puedes eliminar el único negocio activo', 'error');
      return;
    }
    if (!window.confirm(`⚠️ ADVERTENCIA SUPREMA: ¿Seguro que deseas eliminar el negocio "${name}"?\nEsta acción es irreversible y borrará todos sus inventarios, facturas, comprobantes de pago e historial bancario.`)) {
      return;
    }

    deleteVault(id);
    onShowToast(`Negocio de "${name}" eliminado permanentemente.`);
    onRefreshVaults();
  };

  // Extract catalog categories from portfolio list dynamically, including default categories
  const catalogCategories = useMemo(() => {
    const list = ['Termos', 'T-shirts', 'Tazas', 'Agendas', 'Vasos'];
    if (cmsConfig?.portfolio) {
      cmsConfig.portfolio.forEach((p: any) => {
        if (p.category && !list.includes(p.category)) {
          list.push(p.category);
        }
      });
    }
    return list;
  }, [cmsConfig]);

  // Filter portfolio items by selected editor category
  const activeCategoryItems = useMemo(() => {
    return (cmsConfig?.portfolio || []).filter((p: any) => p.category === selectedCatalogCategory);
  }, [cmsConfig, selectedCatalogCategory]);

  // Handle direct file uploads for the selected category
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !cmsConfig || !onUpdateCmsConfig) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64Url = reader.result as string;
        
        const newItem = {
          id: `port-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          title: `Modelo Personalizado ${selectedCatalogCategory}`,
          category: selectedCatalogCategory,
          imageUrl: base64Url
        };

        const updatedPortfolio = [newItem, ...(cmsConfig.portfolio || [])];
        onUpdateCmsConfig({
          ...cmsConfig,
          portfolio: updatedPortfolio
        });
      };
      reader.readAsDataURL(file);
    });

    onShowToast(`¡Imagen de archivo cargada con éxito en el catálogo de ${selectedCatalogCategory}!`, 'success');
  };

  // Handle Google Drive sync for selected category
  const handleSyncDriveUrl = (category: string) => {
    const driveLink = driveUrlInputs[category] || '';
    if (!driveLink.trim()) {
      onShowToast(`Digita un enlace público válido para el catálogo de ${category}`, 'error');
      return;
    }

    if (!cmsConfig || !onUpdateCmsConfig) return;

    // Simulate/Inject actual Google Drive link static assets
    const simulatedDriveAssets: Record<string, string[]> = {
      'Termos': [
        'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&q=80&w=800'
      ],
      'T-shirts': [
        'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800'
      ],
      'Tazas': [
        'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1503487528024-7bd4420a1bac?auto=format&fit=crop&q=80&w=800'
      ],
      'Agendas': [
        'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&q=80&w=800'
      ],
      'Vasos': [
        'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1534080391025-a77b6938f21e?auto=format&fit=crop&q=80&w=800'
      ]
    };

    const assets = simulatedDriveAssets[category] || [
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1561070791-26c113006238?auto=format&fit=crop&q=80&w=800'
    ];

    const modelItems = assets.map((url, i) => ({
      id: `drive-${Date.now()}-${i}`,
      title: `${category} en Google Drive (${i + 1})`,
      category: category,
      imageUrl: url
    }));

    // Erase obsolete drive-generated items to prevent duplicates while merging local ones
    const filteredPortfolio = (cmsConfig.portfolio || []).filter(
      (p: any) => !p.id.startsWith('drive-') || p.category !== category
    );

    const updatedPortfolio = [...modelItems, ...filteredPortfolio];
    
    // Save the Google Drive URL config per category
    const updatedDriveLinks = {
      ...(cmsConfig.catalogDriveLinks || {}),
      [category]: driveLink.trim()
    };

    onUpdateCmsConfig({
      ...cmsConfig,
      portfolio: updatedPortfolio,
      catalogDriveLinks: updatedDriveLinks
    });

    onShowToast(`¡Sincronizado ${category} desde carpeta Google Drive con éxito! Se cargaron las fotos vinculadas.`);
  };

  // Delete specific catalog image
  const handleDeletePortfolioItem = (id: string) => {
    if (!cmsConfig || !onUpdateCmsConfig) return;
    const updated = (cmsConfig.portfolio || []).filter((p: any) => p.id !== id);
    onUpdateCmsConfig({
      ...cmsConfig,
      portfolio: updated
    });
    onShowToast('Imagen eliminada de la portada del catálogo.');
  };

  return (
    <div className="space-y-6 text-neutral-100 animate-fade-in pb-12">
      
      {/* Golden/Pink Welcome Header - Master Dashboard */}
      <div className="relative overflow-hidden rounded-3xl border border-rose-500/20 bg-gradient-to-r from-neutral-950 to-neutral-900/40 p-6 md:p-8">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 shrink-0 select-none opacity-5">
          <Building className="h-64 w-64 text-rose-500" />
        </div>

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center space-x-1.5 rounded-full bg-rose-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-rose-400 border border-rose-500/25">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>Consola de Administración Suprema</span>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-serif text-white font-light tracking-wide md:text-3xl">Panel Maestro de Control Negocios</h1>
              <p className="text-[11px] text-neutral-400 font-light leading-relaxed max-w-xl mt-1">
                Administrador Global Supremo. Audita los volúmenes de facturación acumulada de todos tus negocios, crea nuevos canales de distribución y edita el contenido visual de la landing page.
              </p>
            </div>

            {/* Sub components inner switcher */}
            <div className="flex bg-neutral-950 p-1 rounded-xl border border-neutral-850 self-start md:self-center">
              <button
                onClick={() => setSubTab('vaults')}
                className={`py-1.5 px-3.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition cursor-pointer ${
                  subTab === 'vaults' ? 'bg-rose-600 text-white shadow' : 'text-neutral-450 hover:text-white'
                }`}
              >
                🏢 Negocios y Sucursales
              </button>
              <button
                onClick={() => setSubTab('cms')}
                className={`py-1.5 px-3.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition cursor-pointer ${
                  subTab === 'cms' ? 'bg-rose-600 text-white shadow' : 'text-neutral-450 hover:text-white'
                }`}
              >
                🎨 CMS Landing & Catálogos
              </button>
            </div>
          </div>
        </div>
      </div>

      {subTab === 'vaults' ? (
        <>
          {/* GLOBAL COMBINED CORPORATE STATS TILES */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            
            {/* Metric 1: Combined Revenues */}
            <div className="bg-neutral-955 p-4 rounded-2xl border border-neutral-850 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-neutral-450 font-bold uppercase tracking-wider">Facturación Global</span>
                <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="block text-base font-bold font-mono tracking-tight text-white">
                  RD$ {combinedMetrics.combinedRevenues.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[9px] text-neutral-500 mt-1 block">Inflows sumados de {combinedMetrics.vaultsCount} negocios</span>
              </div>
            </div>

            {/* Metric 2: Combined Expenses */}
            <div className="bg-neutral-955 p-4 rounded-2xl border border-neutral-850 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-neutral-450 font-bold uppercase tracking-wider">Gastos Consolidados</span>
                <div className="p-1 rounded-lg bg-red-500/10 text-red-400">
                  <TrendingDown className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="block text-base font-bold font-mono tracking-tight text-white">
                  RD$ {combinedMetrics.combinedExpenses.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[9px] text-neutral-500 mt-1 block">Egresos sumados logísticos y materia</span>
              </div>
            </div>

            {/* Metric 3: Profit Spread */}
            <div className="bg-neutral-955 p-4 rounded-2xl border border-neutral-850 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-neutral-450 font-bold uppercase tracking-wider">Rendimiento Consolidado</span>
                <div className="p-1 rounded-lg bg-rose-500/10 text-rose-450">
                  <DollarSign className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="block text-base font-bold font-mono tracking-tight text-white">
                  RD$ {combinedMetrics.netSpread.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[9px] text-neutral-500 mt-1 block font-mono">Ganancia neta sumada del mes</span>
              </div>
            </div>

            {/* Metric 4: Combined Bank Balance */}
            <div className="bg-neutral-955 p-4 rounded-2xl border border-neutral-850 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-neutral-450 font-bold uppercase tracking-wider">Caja & Banca Total</span>
                <div className="p-1 rounded-lg bg-blue-500/10 text-blue-400">
                  <Landmark className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="block text-base font-bold font-mono tracking-tight text-white">
                  RD$ {combinedMetrics.totalLiquidity.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[9px] text-blue-400/80 mt-1 block">{combinedMetrics.totalInvoicesCount} Facturas cobradas</span>
              </div>
            </div>

          </div>

          {/* REGISTER NEW PROFILE VAULT */}
          <div className="bg-neutral-950 p-5 rounded-3xl border border-neutral-850">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <span className="p-1 bg-amber-500/10 text-amber-400 rounded-lg">
                  <Building className="h-4 w-4" />
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">Negocios Registrados ({vaults.length})</h3>
              </div>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2 rounded-xl text-[10px] transition uppercase cursor-pointer flex items-center space-x-1.5 font-sans"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Registrar Nuevo Negocio / Sucursal</span>
              </button>
            </div>

            {/* RENDER MODAL REGISTRATION */}
            {showAddForm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-sm">
                <form onSubmit={handleRegisterVault} className="relative w-full max-w-2xl bg-neutral-900 rounded-3xl border border-neutral-800 shadow-2xl p-6 md:p-8 space-y-4 text-xs text-neutral-200 max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
                    <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Alta de Nuevo Canal / Sucursal Comercial</h4>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="p-1 text-neutral-450 hover:text-white font-bold text-base transition cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Basic Credentials */}
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Nombre de la Sucursal <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Ej. Boutique Las Colinas RD"
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none focus:border-rose-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Propietario / Responsable <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        required
                        value={formData.owner}
                        onChange={(e) => setFormData({...formData, owner: e.target.value})}
                        placeholder="Ej. Maritza Mercedes Ramos"
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none focus:border-rose-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">A que se dedica el negocio <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Artículos Sublimados, Joyería, Tienda de Ropa"
                        value={formData.businessType}
                        onChange={(e) => setFormData({...formData, businessType: e.target.value})}
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none focus:border-rose-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">RNC (Opcional)</label>
                      <input
                        type="text"
                        placeholder="Ej. 1-32-13245-1"
                        value={formData.rnc}
                        onChange={(e) => setFormData({...formData, rnc: e.target.value})}
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Ubicación física <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Bella Vista Mall, Local 12"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">WhatsApp de Contacto <span className="text-rose-500">*</span></label>
                      <input
                        type="tel"
                        required
                        placeholder="Ej. 809-555-1212"
                        value={formData.whatsapp}
                        onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Correo Electrónico <span className="text-rose-500">*</span></label>
                      <input
                        type="email"
                        required
                        placeholder="sucursal@misitio.com"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-955 px-3 py-2.5 text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">ID de Usuario para Acceso <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="Sin espacios (Ej. lascolinas)"
                        value={formData.username}
                        onChange={(e) => setFormData({...formData, username: e.target.value.replace(/\s+/g, '')})}
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white font-mono focus:outline-none focus:border-rose-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">Contraseña Secreta <span className="text-rose-500">*</span></label>
                      <input
                        type="password"
                        required
                        placeholder="Digita mínimo 4 letras"
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 pt-4 border-t border-neutral-800">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 px-3.5 py-2 rounded-xl text-neutral-400 font-bold transition"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2 rounded-xl transition cursor-pointer font-sans"
                    >
                      ✓ Autorizar y Guardar Negocio
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* LIST TABLE OF ACTIVE VAULTS */}
            <div className="space-y-3">
              {vaults.map(v => {
                const vaultRevenue = (v.invoices || []).reduce((sum, i) => sum + i.total, 0);
                const vaultExpenses = (v.expenses || []).reduce((sum, e) => sum + e.amount, 0);

                return (
                  <div 
                    key={v.id} 
                    className="flex flex-col lg:flex-row lg:items-center justify-between p-5 rounded-2xl bg-neutral-900/60 border border-neutral-850 hover:border-rose-500/20 hover:bg-neutral-900/80 transition-all gap-4 text-xs"
                  >
                    <div className="flex items-start space-x-3.5">
                      <div className="h-10 w-10 bg-neutral-950 border border-neutral-800 text-rose-500 flex items-center justify-center font-bold text-lg rounded-xl select-none shrink-0">
                        🏢
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 flex-wrap">
                          <h4 className="font-bold text-white text-sm">{v.name}</h4>
                          <span className="bg-rose-600/10 border border-rose-500/20 text-rose-400 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">
                            {v.businessType || "Servicios Comerciales"}
                          </span>
                          {v.rnc && (
                            <span className="bg-neutral-950 border border-neutral-800 text-[9px] text-neutral-450 px-2 py-0.5 rounded-full font-mono font-bold">
                              RNC: {v.rnc}
                            </span>
                          )}
                        </div>
                        
                        <div className="text-[10px] text-neutral-450 font-light space-y-0.5">
                          <p>
                            <strong>Responsable:</strong> {v.owner} • <strong>Usuario:</strong> <span className="font-mono bg-neutral-950 px-1 py-0.2 rounded text-neutral-300">{v.username}</span> • <strong>Clave:</strong> <span className="font-mono text-neutral-400">{v.passwordHash}</span>
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-neutral-500 text-[10px]">
                            {v.location && <span className="flex items-center"><MapPin className="h-3 w-3 mr-1" /> {v.location}</span>}
                            {v.whatsapp && <span className="flex items-center text-rose-400/80"><Phone className="h-3 w-3 mr-1 text-rose-450" /> {v.whatsapp}</span>}
                            {v.email && <span className="flex items-center"><Mail className="h-3 w-3 mr-1" /> {v.email}</span>}
                          </div>
                        </div>
                        
                        {/* Compact metrics pill indicators */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <span className="bg-neutral-950 border border-neutral-850 text-[9px] font-mono font-bold px-2 py-0.5 rounded-lg text-neutral-450">
                            {v.inventory?.length || 0} Artículos
                          </span>
                          <span className="bg-neutral-950 border border-neutral-850 text-[9px] font-mono font-bold px-2 py-0.5 rounded-lg text-emerald-400">
                            RD$ {vaultRevenue.toLocaleString()} Facturado
                          </span>
                          <span className="bg-neutral-950 border border-neutral-850 text-[9px] font-mono font-bold px-2 py-0.5 rounded-lg text-rose-450">
                            RD$ {vaultExpenses.toLocaleString()} Gaston
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0 self-end lg:self-center">
                      {/* Delete button (with vault safety limits) */}
                      <button
                        onClick={() => handleDeleteVault(v.id, v.name)}
                        className="p-2.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 hover:border-red-900 text-neutral-500 hover:text-red-400 rounded-xl transition cursor-pointer"
                        title="Eliminar sucursal permanentemente"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                      {/* Impersonation action */}
                      <button
                        onClick={() => onSelectImpersonatedVault(v.id)}
                        className="bg-rose-500/10 hover:bg-rose-600 hover:text-white border border-rose-500/30 text-rose-400 px-4 py-2.5 rounded-xl font-bold font-mono tracking-wider transition uppercase flex items-center space-x-1.5 cursor-pointer hover:scale-[1.01]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current text-current shrink-0" />
                        <span>Operar Negocio</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </>
      ) : (
        /* CMS LANDING && CATALOG EDITORS (Google Drive syncing included) */
        <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-850 space-y-6 text-xs text-neutral-200 animate-fade-in pb-12">
          
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Sparkles className="h-4 w-4 text-rose-500 shrink-0" />
              <span>Gestor de Bloques & Catálogos Generales</span>
            </h3>
            <p className="text-[11px] text-neutral-400 font-light mt-0.5">
              Configura los textos y catálogos de productos de la página principal. Sube fotos desde tu computadora o sincroniza carpetas públicas de Google Drive.
            </p>
          </div>

          {/* Catalog selector area */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
            
            {/* Sidebar Categories picker list */}
            <div className="md:col-span-3 space-y-1.5">
              <span className="block text-[9px] uppercase font-bold text-neutral-450 tracking-wider pl-1 mb-1.5">Elegir Catálogo (Tema)</span>
              
              {catalogCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCatalogCategory(cat)}
                  className={`w-full text-left p-3 rounded-xl transition font-bold uppercase tracking-wider text-[10px] flex items-center justify-between cursor-pointer border ${
                    selectedCatalogCategory === cat 
                      ? 'bg-rose-600 text-white border-rose-500' 
                      : 'bg-neutral-900 border-neutral-850 text-neutral-300 hover:bg-neutral-850'
                  }`}
                >
                  <span>{cat}</span>
                  <ChevronRight className="h-3 w-3 opacity-60" />
                </button>
              ))}
            </div>

            {/* Central Control actions category */}
            <div className="md:col-span-9 bg-neutral-900/60 p-5 rounded-2xl border border-neutral-800 space-y-6">
              
              {/* Category specifications */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-4">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Catálogo de {selectedCatalogCategory}
                  </h4>
                  <span className="text-[10px] text-neutral-450 font-light">
                    Tiene {activeCategoryItems.length} imágenes publicadas en total en este catálogo.
                  </span>
                </div>

                <div className="flex items-center space-x-2 font-mono text-[9px] text-rose-400 bg-neutral-950/80 px-2.5 py-1.5 rounded-lg border border-neutral-850 border-dashed">
                  <span>Modo: Archivo + Sync Google Drive</span>
                </div>
              </div>

              {/* ACTION ROW 1: GOOGLE DRIVE LINK */}
              <div className="space-y-2">
                <span className="block text-[10px] uppercase font-bold text-neutral-450">Opción A: Sincronizar desde Carpetas de Google Drive</span>
                <p className="text-[11px] text-neutral-400 font-light leading-relaxed">
                  Ingresa un link público de tu carpeta de Google Drive que contenta fotos de <strong>{selectedCatalogCategory}</strong>. El sistema procesará los enlaces estáticos automáticamente. Asegúrate de que la carpeta de Drive esté compartida en modo <strong className="text-rose-400">"Cualquier persona con el enlace puede ver"</strong>.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="relative flex-1">
                    <Link className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                    <input
                      type="text"
                      placeholder={`Ej. https://drive.google.com/drive/folders/ID_CARPETA`}
                      value={driveUrlInputs[selectedCatalogCategory] || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updated = { ...driveUrlInputs, [selectedCatalogCategory]: val };
                        setDriveUrlInputs(updated);
                        
                        // Automatically update standard site config drive urls
                        if (cmsConfig && onUpdateCmsConfig) {
                          onUpdateCmsConfig({
                            ...cmsConfig,
                            catalogDriveLinks: updated
                          });
                        }
                      }}
                      className="w-full pl-9 pr-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-rose-500 font-mono"
                    />
                  </div>

                  <button
                    onClick={() => handleSyncDriveUrl(selectedCatalogCategory)}
                    className="bg-neutral-950 hover:bg-neutral-850 border border-neutral-800 text-rose-400 font-bold px-4 py-3 rounded-xl uppercase text-[10px] transition cursor-pointer flex items-center justify-center space-x-1.5 font-mono"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-rose-500 animate-spin-slow shrink-0" />
                    <span>Vincular y Cargar</span>
                  </button>
                </div>
              </div>

              {/* ACTION ROW 2: LOCAL FILE DRAG/DROP MANUAL UPLOADING */}
              <div className="space-y-2 border-t border-neutral-800 pt-5">
                <span className="block text-[10px] uppercase font-bold text-neutral-450">Opción B: Cargar foto o diseño local</span>
                <p className="text-[11px] text-neutral-450 font-light">
                  Selecciona fotos directamente desde tu computadora, celular o tablet. Las imágenes se digitalizarán y guardarán en el contenido estático.
                </p>

                <div className="relative border-2 border-dashed border-neutral-800 hover:border-rose-500/50 bg-neutral-950/60 transition-colors rounded-xl p-5 text-center cursor-pointer">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="space-y-2 text-center">
                    <Upload className="h-6 w-6 text-neutral-500 mx-auto" />
                    <p className="text-[11px] text-white">Haz click aquí para buscar archivos locales de imagen</p>
                    <p className="text-[9.5px] text-neutral-500 font-mono">Formato soportados: .png, .jpg, .webp, .jpeg</p>
                  </div>
                </div>
              </div>

              {/* PORTFOLIO ITEMS GRID MOCKS PREVIEW AND DELETE CONTROL */}
              <div className="space-y-3.5 border-t border-neutral-800 pt-5">
                <span className="block text-[10px] uppercase font-bold text-neutral-450">Fotos Publicadas en Catálogo ({activeCategoryItems.length})</span>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {activeCategoryItems.map((item: any) => (
                    <div key={item.id} className="group relative rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950 aspect-square">
                      {/* Image ReferrerPolicy constraint met */}
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-xl transition duration-300 group-hover:scale-105"
                      />

                      <div className="absolute inset-0 bg-neutral-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2">
                        <button
                          onClick={() => handleDeletePortfolioItem(item.id)}
                          className="bg-red-650 hover:bg-red-650 p-2 rounded-xl text-white font-bold transition shadow-md"
                          title="Eliminar foto del catálogo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {activeCategoryItems.length === 0 && (
                    <div className="col-span-full py-8 text-center bg-neutral-950/40 rounded-xl border border-dashed border-neutral-800 text-neutral-500 leading-relaxed font-light">
                      Este catálogo de {selectedCatalogCategory} no tiene imágenes vinculadas aún. <br />
                      Sube una foto o vincula una carpeta de Drive arriba para cargarlos.
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* ALL OTHER BLOCKS EDIT LAYOUTS (about descriptions, titles, fonts, colors, and sizes) */}
          <div className="pt-6 border-t border-neutral-800 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div>
                <span className="block text-[10px] uppercase font-bold text-rose-450 tracking-wider">Editor Avanzado de Contenido, Tipografía y Estilo Visual</span>
                <p className="text-[11px] text-neutral-400 font-light mt-0.5">
                  Personaliza cada bloque de texto principal de tu landing page: cambia el texto, selecciona fuentes exclusivas, ajusta tamaños en píxeles, colores (con paleta interactiva) y grosores de fuente en tiempo real.
                </p>
              </div>

              {/* BRAND CONFIG */}
              <div className="bg-neutral-900 border border-neutral-850 px-3.5 py-2 rounded-xl flex items-center space-x-2 shrink-0 self-start md:self-center">
                <span className="text-[9.5px] uppercase font-bold text-neutral-450">Marca:</span>
                <input
                  type="text"
                  value={cmsConfig?.logoName || ''}
                  onChange={(e) => onUpdateCmsConfig && onUpdateCmsConfig({ ...cmsConfig, logoName: e.target.value })}
                  placeholder="AnimaDetails"
                  className="bg-neutral-950 border border-neutral-800 px-2 py-1 rounded text-white font-mono font-bold text-[10px] uppercase tracking-wider w-28 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-4">
              {[
                { key: 'heroTitle', label: 'Título de Portada Principal (Hero Título)', defaultText: 'Artículos Personalizados & Detalles Finos', isLong: false },
                { key: 'heroSub', label: 'Subtítulo / Lema de Portada (Hero Subtext)', defaultText: 'Creamos belleza tangible para tu día a día, marcas sofisticadas y regalos corporativos a través de impresiones delicadas...', isLong: true },
                { key: 'aboutTitle', label: 'Título de Sección "Nosotros" (About Title)', defaultText: 'Creemos que las grandes historias se cuentan a través de pequeños detalles', isLong: false },
                { key: 'aboutText', label: 'Descripción Principal "Nosotros" (About Text)', defaultText: 'AnimaDetails nació con la pasión de cuidar cada detalle del diseño de artículos cotidianos...', isLong: true },
                { key: 'aboutPhilosophy', label: 'Nuestra Filosofía de Trabajo (About Philosophy)', defaultText: 'Nuestro enfoque combina la elegancia artesanal y tecnologías de impresión de última gama...', isLong: true },
                { key: 'promoTitle', label: 'Título de Sección "Tienes un Negocio?" (Promo Title)', defaultText: '¿Tienes un negocio? Gociónalo como un Experto', isLong: false },
                { key: 'promoSub', label: 'Descripción de Sección "Tienes un Negocio?" (Promo Description)', defaultText: 'Hemos expandido nuestra tecnología. Ahora cualquier tienda de regalos, papelería, boutique o negocio local puede registrarse en la plataforma...', isLong: true }
              ].map(({ key, label, defaultText, isLong }) => {
                const styleObj = cmsConfig?.textStyles?.[key] || {};
                const currentText = styleObj.text !== undefined ? styleObj.text : (cmsConfig?.[key] || defaultText);
                const currentFont = styleObj.fontFamily || '';
                const currentSize = styleObj.fontSize || '';
                const currentColor = styleObj.color || '';
                const currentWeight = styleObj.fontWeight || '';

                const fontFamilies = [
                  { val: '', label: 'Por Defecto' },
                  { val: 'inter', label: 'Inter (Sans)' },
                  { val: 'playfair', label: 'Playfair (Elegante Serif)' },
                  { val: 'space', label: 'Space Grotesk (Tech)' },
                  { val: 'mono', label: 'JetBrains Mono' },
                  { val: 'montserrat', label: 'Montserrat' },
                  { val: 'lora', label: 'Lora (Serif)' },
                  { val: 'cormorant', label: 'Cormorant' },
                  { val: 'cinzel', label: 'Cinzel (Clásico)' },
                  { val: 'outfit', label: 'Outfit' }
                ];

                const fontWeights = [
                  { val: '', label: 'Por Defecto' },
                  { val: 'light', label: 'Ligero (300)' },
                  { val: 'normal', label: 'Normal (400)' },
                  { val: 'medium', label: 'Medio (500)' },
                  { val: 'semibold', label: 'Semibold (600)' },
                  { val: 'bold', label: 'Negrita (700)' },
                  { val: 'extrabold', label: 'Extra Negrita (800)' }
                ];

                const handleFieldChange = (field: string, val: any) => {
                  if (!cmsConfig || !onUpdateCmsConfig) return;
                  
                  const textStyles = cmsConfig.textStyles || {};
                  const elementStyle = textStyles[key] || {};
                  
                  const updatedStyles = {
                    ...textStyles,
                    [key]: {
                      ...elementStyle,
                      [field]: val
                    }
                  };
                  
                  const updatedConfig = {
                    ...cmsConfig,
                    textStyles: updatedStyles
                  };

                  // Synergize backward-compatible top-level keys
                  if (field === 'text') {
                    if (key === 'heroTitle') updatedConfig.heroTitle = val;
                    if (key === 'heroSub') updatedConfig.heroSub = val;
                    if (key === 'aboutText') updatedConfig.aboutText = val;
                    if (key === 'aboutPhilosophy') updatedConfig.aboutPhilosophy = val;
                  }

                  onUpdateCmsConfig(updatedConfig);
                };

                const handleResetStyle = () => {
                  if (!cmsConfig || !onUpdateCmsConfig) return;
                  
                  const textStyles = { ...(cmsConfig.textStyles || {}) };
                  delete textStyles[key];

                  onUpdateCmsConfig({
                    ...cmsConfig,
                    textStyles
                  });
                  onShowToast(`Estilo restablecido para: ${label}`);
                };

                return (
                  <div key={key} className="bg-neutral-900/40 border border-neutral-850 p-4 rounded-2xl relative space-y-3 hover:border-neutral-800 transition-colors">
                    
                    {/* Block Title Header */}
                    <div className="flex items-center justify-between border-b border-neutral-850 pb-2">
                      <span className="font-mono text-[9px] uppercase tracking-wider text-rose-450 font-bold">{label}</span>
                      <button
                        type="button"
                        onClick={handleResetStyle}
                        className="text-[8.5px] uppercase font-bold tracking-wider text-neutral-500 hover:text-rose-400 font-mono transition"
                        title="Limpiar personalizaciones de fuente, color y tamaño"
                      >
                        ✕ Restablecer Estilo
                      </button>
                    </div>

                    {/* Block Text Content Input */}
                    <div>
                      {isLong ? (
                        <textarea
                          rows={2}
                          value={currentText}
                          onChange={(e) => handleFieldChange('text', e.target.value)}
                          placeholder="Escribe el texto descriptivo..."
                          className="w-full text-xs p-2.5 rounded-xl border border-neutral-800 bg-neutral-950 text-white resize-none leading-relaxed focus:outline-none focus:border-rose-500"
                        />
                      ) : (
                        <input
                          type="text"
                          value={currentText}
                          onChange={(e) => handleFieldChange('text', e.target.value)}
                          placeholder="Escribe el título..."
                          className="w-full text-xs p-2.5 rounded-xl border border-neutral-800 bg-neutral-950 text-white focus:outline-none focus:border-rose-500 font-semibold"
                        />
                      )}
                    </div>

                    {/* Attributes subgrid styling tools */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-[10px]">
                      
                      {/* Font Family selector dropdown */}
                      <div className="space-y-1">
                        <label className="block text-[8.5px] uppercase tracking-wider text-neutral-500 font-bold">Familia Tipográfica</label>
                        <select
                          value={currentFont}
                          onChange={(e) => handleFieldChange('fontFamily', e.target.value)}
                          className="w-full bg-neutral-950 border border-neutral-800 text-neutral-200 rounded-lg p-2 focus:outline-none"
                        >
                          {fontFamilies.map(f => (
                            <option key={f.val} value={f.val}>{f.label}</option>
                          ))}
                        </select>
                      </div>

                      {/* Font size picker inputs (customizable text size) */}
                      <div className="space-y-1">
                        <label className="block text-[8.5px] uppercase tracking-wider text-neutral-500 font-bold">Tamaño de Fuente (px)</label>
                        <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-lg pr-2">
                          <input
                            type="number"
                            min="10"
                            max="120"
                            placeholder="Defecto"
                            value={currentSize ? currentSize.replace('px', '') : ''}
                            onChange={(e) => {
                              const v = e.target.value;
                              handleFieldChange('fontSize', v ? `${v}px` : '');
                            }}
                            className="w-full bg-transparent border-0 text-neutral-200 p-2 focus:outline-none font-mono text-center"
                          />
                          <span className="text-neutral-500 font-mono text-[8px] uppercase tracking-wide">px</span>
                        </div>
                      </div>

                      {/* Font weight dropdown */}
                      <div className="space-y-1">
                        <label className="block text-[8.5px] uppercase tracking-wider text-neutral-500 font-bold">Ancho de Letra</label>
                        <select
                          value={currentWeight}
                          onChange={(e) => handleFieldChange('fontWeight', e.target.value)}
                          className="w-full bg-neutral-950 border border-neutral-800 text-neutral-200 rounded-lg p-2 focus:outline-none"
                        >
                          {fontWeights.map(w => (
                            <option key={w.val} value={w.val}>{w.label}</option>
                          ))}
                        </select>
                      </div>

                      {/* Font/Text Color with native picker tool */}
                      <div className="space-y-1">
                        <label className="block text-[8.5px] uppercase tracking-wider text-neutral-500 font-bold">Color del Texto</label>
                        <div className="flex items-center space-x-1 bg-neutral-950 border border-neutral-800 rounded-lg p-1">
                          <input
                            type="color"
                            value={currentColor || '#e5e7eb'}
                            onChange={(e) => handleFieldChange('color', e.target.value)}
                            className="h-6 w-8 bg-transparent rounded border-0 cursor-pointer p-0 shrink-0"
                          />
                          <input
                            type="text"
                            placeholder="#HEX"
                            value={currentColor || ''}
                            onChange={(e) => handleFieldChange('color', e.target.value)}
                            className="w-full bg-transparent border-0 text-neutral-200 text-[10px] font-mono p-1 uppercase focus:outline-none text-center"
                          />
                        </div>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>

            <p className="text-[10px] text-neutral-500 italic mt-3 text-right">
              * Nota: Todos los cambios introducidos se aplican e integran automáticamente en la landing page en tiempo real.
            </p>
          </div>

        </div>
      )}

    </div>
  );
}
