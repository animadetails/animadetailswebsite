import { useState, useMemo, FormEvent } from 'react';
import { 
  Building, Users, Landmark, TrendingUp, TrendingDown, DollarSign, 
  Plus, Trash2, ShieldCheck, Key, RefreshCw, ChevronRight, Play, Eye
} from 'lucide-react';
import { BusinessVault, createNewVault, deleteVault } from '../lib/vaultStore';

interface VaultMasterProps {
  vaults: BusinessVault[];
  onRefreshVaults: () => void;
  onSelectImpersonatedVault: (vaultId: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function VaultMaster({ vaults, onRefreshVaults, onSelectImpersonatedVault, onShowToast }: VaultMasterProps) {
  // New Vault Register Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    owner: '',
    username: '',
    password: ''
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
    const { name, owner, username, password } = formData;

    if (!name.trim() || !owner.trim() || !username.trim() || !password.trim()) {
      onShowToast('Faltan campos por completar para registrar el Negocio', 'error');
      return;
    }

    if (vaults.some(v => v.username.toLowerCase() === username.toLowerCase().trim())) {
      onShowToast('⚠️ Error: Ya existe un negocio con ese ID de usuario', 'error');
      return;
    }

    createNewVault(name, owner, username, password);
    onShowToast(`¡Negocio Corporativo "${name}" registrado correctamente!`);
    onRefreshVaults();
    
    // Clear Form
    setFormData({
      name: '',
      owner: '',
      username: '',
      password: ''
    });
    setShowAddForm(false);
  };

  // Handle delete business
  const handleDeleteVault = (id: string, name: string) => {
    if (vaults.length <= 1) {
      onShowToast('No puedes eliminar el único negocio activo', 'error');
      return;
    }
    if (!window.confirm(`⚠️ ADVERTENCIA: ¿Seguro que deseas eliminar permanentemente por completo el negocio "${name}"?\nEsta acción es irreversible y borrará sus inventarios, facturas y flujo contable.`)) {
      return;
    }

    deleteVault(id);
    onShowToast(`Negocio "${name}" depurado.`);
    onRefreshVaults();
  };

  return (
    <div className="space-y-6 text-neutral-100 animate-fade-in pb-12">
      
      {/* Golden/Pink Welcome Header */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-gradient-to-r from-neutral-950 to-neutral-900/40 p-6 md:p-8">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 shrink-0 select-none opacity-5">
          <Building className="h-64 w-64 text-amber-500" />
        </div>

        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center space-x-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-400 border border-amber-500/25">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>Consola de Administración Suprema</span>
          </div>
          <h1 className="text-2xl font-serif text-white font-light tracking-wide md:text-3xl">Panel Maestro de Negocios</h1>
          <p className="text-[11px] text-neutral-400 font-light leading-relaxed">
            Bienvenido, Administrador Global. Desde esta terminal unificada, puedes auditar volúmenes comerciales consolidados, 
            dar de alta nuevos "Vaults" departamentales y acceder instantáneamente con privilegios directos a cualquier negocio.
          </p>
        </div>
      </div>

      {/* GLOBAL COMBINED CORPORATE STATS TILES */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        
        {/* Metric 1: Combined Revenues */}
        <div className="bg-neutral-955 p-4 rounded-2xl border border-neutral-850 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-neutral-450 font-bold uppercase tracking-wider">Facturación Global</span>
            <div className="p-1 rounded-lg bg-amber-500/10 text-amber-400">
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
            <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="block text-base font-bold font-mono tracking-tight text-emerald-400">
              RD$ {combinedMetrics.netSpread.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-neutral-500 mt-1 block">Ganancia bruta consolidada</span>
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
            className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-3.5 py-1.5 rounded-xl text-xs transition uppercase cursor-pointer flex items-center space-x-1"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Nuevo Perfil / Vault</span>
          </button>
        </div>

        {/* RENDER MODAL REGISTRATION */}
        {showAddForm && (
          <form onSubmit={handleRegisterVault} className="bg-neutral-900/60 p-5 rounded-2xl border border-neutral-800 space-y-4 animate-fade-in mb-5 text-xs">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Alta de Nuevo Negocio / Sucursal Comercial</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Nombre del Negocio</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Ej. Boutique Luxury Gifts Santiago"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Propietario / Responsable Legal</label>
                <input
                  type="text"
                  value={formData.owner}
                  onChange={(e) => setFormData({...formData, owner: e.target.value})}
                  placeholder="Ej. Anabel Mercedes Rodríguez"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">ID de Usuario para Acceso</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  placeholder="Ej. boutiquesantiago (sin espacios)"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white font-mono focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Contraseña Privada de la Sucursal</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder="Mínimo 4 caracteres"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 px-3.5 py-2 rounded-xl text-neutral-400 font-bold transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-4 py-2 rounded-xl transition cursor-pointer font-mono"
              >
                ✓ Autorizar Negocio
              </button>
            </div>
          </form>
        )}

        {/* LIST TABLE OF ACTIVE VAULTS */}
        <div className="space-y-3">
          {vaults.map(v => {
            const vaultRevenue = (v.invoices || []).reduce((sum, i) => sum + i.total, 0);
            const vaultExpenses = (v.expenses || []).reduce((sum, e) => sum + e.amount, 0);

            return (
              <div 
                key={v.id} 
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-neutral-900/60 border border-neutral-850 hover:border-amber-500/20 hover:bg-neutral-900 transition-all gap-4"
              >
                <div className="flex items-start space-x-3 text-xs">
                  <div className="h-9 w-9 bg-neutral-950 border border-neutral-800 text-amber-400 flex items-center justify-center font-bold text-base rounded-xl select-none shrink-0">
                    🏢
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{v.name}</h4>
                    <span className="block text-[10px] font-mono text-neutral-500 uppercase mt-0.5">
                      Responsable: {v.owner} • Usuario: {v.username} • Clave: {v.passwordHash}
                    </span>
                    
                    {/* Compact pill indicators */}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="bg-neutral-950 border border-neutral-850 text-[9px] font-mono font-bold px-2 py-0.5 rounded-lg text-neutral-400">
                        {v.inventory?.length || 0} Artículos
                      </span>
                      <span className="bg-neutral-950 border border-neutral-850 text-[9px] font-mono font-bold px-2 py-0.5 rounded-lg text-emerald-400">
                        RD$ {vaultRevenue.toLocaleString()} Facturado
                      </span>
                      <span className="bg-neutral-950 border border-neutral-850 text-[9px] font-mono font-bold px-2 py-0.5 rounded-lg text-rose-400">
                        RD$ {vaultExpenses.toLocaleString()} Gaston
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 justify-end sm:justify-start shrink-0 text-xs">
                  {/* Delete button (with vault safety) */}
                  <button
                    onClick={() => handleDeleteVault(v.id, v.name)}
                    className="p-2 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 hover:border-red-900 text-neutral-500 hover:text-red-400 rounded-xl transition cursor-pointer"
                    title="Depurar negocio sucursal"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  {/* Impersonation action */}
                  <button
                    onClick={() => onSelectImpersonatedVault(v.id)}
                    className="bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 px-3.5 py-2 rounded-xl font-bold font-mono tracking-wider transition uppercase flex items-center space-x-1 cursor-pointer hover:scale-[1.02]"
                  >
                    <Play className="h-3 w-3 fill-current text-amber-400 shrink-0" />
                    <span>Administrar Negocio</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}
