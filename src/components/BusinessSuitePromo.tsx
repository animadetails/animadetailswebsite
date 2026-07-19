import { useState, FormEvent } from 'react';
import { 
  Sparkles, CheckCircle, ArrowRight, ShieldCheck, Database, 
  TrendingUp, FileText, Lock, Building, AppWindow, Moon, Sun, Laptop, 
  User, Mail, Phone, MapPin, Notebook, Briefcase
} from 'lucide-react';
import { getVaults, createNewVault } from '../lib/vaultStore';
import { SiteConfig } from '../types';

interface BusinessSuitePromoProps {
  config?: SiteConfig;
  onOpenLogin?: () => void;
}

export default function BusinessSuitePromo({ config, onOpenLogin }: BusinessSuitePromoProps) {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '',
    dedicatedTo: '',
    rnc: '',
    location: '',
    whatsapp: '',
    email: '',
    username: '',
    password: ''
  });
  
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const { businessName, dedicatedTo, rnc, location, whatsapp, email, username, password } = formData;

    if (!businessName.trim() || !dedicatedTo.trim() || !username.trim() || !password.trim() || !whatsapp.trim() || !email.trim()) {
      setErrorMsg('Por favor completa todos los campos requeridos (*)');
      return;
    }

    // Check if username is taken in any BusinessVault
    const currentVaults = getVaults();
    if (currentVaults.some(v => v.username.toLowerCase() === username.toLowerCase().trim() || v.name.toLowerCase() === businessName.toLowerCase().trim())) {
      setErrorMsg('⚠️ El identificador de usuario o nombre de negocio ya se encuentra registrado. Utiliza otro.');
      return;
    }

    // Register!
    createNewVault(
      businessName.trim(),
      dedicatedTo.trim(),
      username.trim(),
      password.trim(),
      dedicatedTo.trim(),
      rnc.trim() || undefined,
      location.trim() || undefined,
      whatsapp.trim(),
      email.trim()
    );

    setSuccessMsg(`🎉 ¡Felicidades! El negocio "${businessName}" ha sido dado de alta exitosamente en Anima Suite. Ahora puedes ingresar al panel desde el "Acceso Administrativo" arriba con usuario "${username}" y contraseña secreta.`);
    
    // Reset Form
    setFormData({
      businessName: '',
      dedicatedTo: '',
      rnc: '',
      location: '',
      whatsapp: '',
      email: '',
      username: '',
      password: ''
    });
  };

  return (
    <section id="negocios-promo" className="bg-neutral-950 py-24 border-t border-neutral-900 overflow-hidden relative">
      
      {/* Decorative ambient background glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center">
          
          {/* Advertising & Promo context */}
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center space-x-1.5 rounded-full bg-rose-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-rose-400 border border-rose-500/20">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Anima Business Suite 2026</span>
            </span>
            <h2 id="custom-promoTitle" className="text-3xl font-serif text-white font-light tracking-tight sm:text-4xl lg:text-5xl leading-tight">
              {config?.textStyles?.promoTitle?.text || (
                <>
                  ¿Tienes un negocio? <br />
                  <span className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-amber-400 font-sans">
                    Gestiónalo como experto
                  </span>
                </>
              )}
            </h2>
            <p id="custom-promoSub" className="text-sm text-neutral-400 font-light leading-relaxed max-w-2xl">
              {config?.textStyles?.promoSub?.text || "Hemos expandido nuestra tecnología. Ahora cualquier tienda de regalos, papelería, boutique o negocio local puede registrarse en la plataforma y acceder al sistema interactivo unificado de control financiero mensual usado por AnimaDetails."}
            </p>

            {/* Grid of features list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-xs">
              <div className="flex items-start space-x-3 bg-neutral-900/40 p-3.5 rounded-2xl border border-neutral-850">
                <TrendingUp className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-neutral-200 uppercase tracking-wider mb-0.5 text-[10px]">Métricas y Control de Mes</h4>
                  <p className="text-white leading-relaxed font-light">Estructura ingresos, reportes contables y presupuestos automáticos filtrables por mes.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-neutral-900/40 p-3.5 rounded-2xl border border-neutral-850">
                <FileText className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-neutral-200 uppercase tracking-wider mb-0.5 text-[10px]">POS Facturación en PDF</h4>
                  <p className="text-white leading-relaxed font-light">Genera comprobantes, gestiona ventas directas clientes y descarga PDFs al instante.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-neutral-900/40 p-3.5 rounded-2xl border border-neutral-850">
                <Database className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-neutral-200 uppercase tracking-wider mb-0.5 text-[10px]">Inventarios Automatizados</h4>
                  <p className="text-white leading-relaxed font-light">Controla existencias, SKUs, precios de adquisición y disparadores automáticos de restock.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-neutral-900/40 p-3.5 rounded-2xl border border-neutral-850">
                <AppWindow className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-neutral-200 uppercase tracking-wider mb-0.5 text-[10px]">Intercambio de Tema</h4>
                  <p className="text-white leading-relaxed font-light">Cambia entre un deslumbrante modo claro y un elegante modo oscuro según prefieras.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                onClick={() => {
                  setSuccessMsg('');
                  setErrorMsg('');
                  setShowModal(true);
                }}
                className="bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold px-7 py-3 rounded-2xl text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center space-x-2 shadow-lg shadow-rose-950/20 shadow-rose-950/20"
              >
                <span>Registrar mi Negocio Ahora</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenLogin}
                className="bg-neutral-900 hover:bg-neutral-850 text-neutral-200 border border-neutral-800 font-bold px-7 py-3 rounded-2xl text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center space-x-2 shadow-lg hover:border-neutral-700"
              >
                <Lock className="h-4 w-4 text-rose-500" />
                <span>Iniciar sesión con mi negocio</span>
              </button>
              
              <div className="text-[10px] text-neutral-500 font-mono flex items-center justify-center sm:justify-start space-x-1.5 py-2">
                <ShieldCheck className="h-3.5 w-3.5 text-rose-500" />
                <span>Primer mes gratis</span>
              </div>
            </div>
          </div>

          {/* Graphical Mockup representation of workspace elements */}
          <div className="lg:col-span-5 mt-12 lg:mt-0 relative">
            <div className="bg-gradient-to-b from-neutral-900 to-neutral-950 p-6 rounded-3xl border border-neutral-850 shadow-2xl relative space-y-4 font-sans text-neutral-200">
              <div className="flex items-center justify-between border-b border-neutral-850 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  <div className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </div>
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider">Demo de Interfaz Anima Suite</span>
              </div>

              {/* Pseudo KPI blocks */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-neutral-950/80 p-3 rounded-xl border border-neutral-850">
                  <span className="block text-[8px] text-neutral-500 font-bold uppercase tracking-wider">Balance Comercial Mes</span>
                  <span className="text-xs font-bold font-mono text-emerald-400">RD$ 135,400.00</span>
                </div>
                <div className="bg-neutral-950/80 p-3 rounded-xl border border-neutral-850">
                  <span className="block text-[8px] text-neutral-500 font-bold uppercase tracking-wider">Flujo Caja Libre</span>
                  <span className="text-xs font-bold font-mono text-white">RD$ 89,200.00</span>
                </div>
              </div>

              {/* Pseudo invoices log log mock */}
              <div className="bg-neutral-950/50 p-3.5 rounded-2xl border border-neutral-850 space-y-2">
                <span className="block text-[8px] text-rose-450 font-bold uppercase tracking-wider">Últimas Facturas Emitidas (POS)</span>
                
                <div className="flex items-center justify-between text-[10px] bg-neutral-900/60 p-2 rounded-lg border border-neutral-800">
                  <span className="font-bold text-white">FAC-2026-004</span>
                  <span className="text-neutral-400 font-light">RD$ 4,500</span>
                  <span className="bg-emerald-900/50 text-emerald-400 border border-emerald-500/20 text-[8px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wide">PAGADA</span>
                </div>

                <div className="flex items-center justify-between text-[10px] bg-neutral-900/60 p-2 rounded-lg border border-neutral-800">
                  <span className="font-bold text-white">FAC-2026-003</span>
                  <span className="text-neutral-400 font-light">RD$ 2,800</span>
                  <span className="bg-emerald-900/50 text-emerald-400 border border-emerald-500/20 text-[8px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wide">PAGADA</span>
                </div>
              </div>

              {/* Pseudo Switch mode highlight trigger */}
              <div className="flex items-center justify-between text-[9px] text-neutral-500 font-mono pt-1">
                <span className="flex items-center space-x-1">
                  <Sun className="h-3.5 w-3.5 text-yellow-400" />
                  <span className="text-neutral-400">Modo Claro Atractivo</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Moon className="h-3.5 w-3.5 text-rose-400" />
                  <span className="text-neutral-300">Modo Oscuro Intenso</span>
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* REGISTRATION FORM POPUP LIGHTBOX MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-sm">
          <div className="relative w-full max-w-xl bg-neutral-900 rounded-3xl border border-neutral-800 shadow-2xl p-6 md:p-8 space-y-5 text-xs font-medium text-neutral-200 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div className="flex items-center space-x-2.5">
                <div className="h-8 w-8 rounded-lg bg-rose-600 flex items-center justify-center font-bold text-white text-sm">
                  🏢
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Registrar Sucursal / Negocio en Anima Suite</h3>
                  <span className="block text-[10px] text-neutral-400">Ingresa la información requerida para estructurar tu Almacén Financiero.</span>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 text-neutral-450 hover:text-white text-base font-bold transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {successMsg ? (
              <div className="p-5 bg-emerald-950/40 border border-emerald-500/20 text-emerald-300 rounded-2xl space-y-3 leading-relaxed">
                <p className="text-[11px]">{successMsg}</p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setSuccessMsg('');
                      // Scroll to top where Admin button is
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bg-emerald-500 text-neutral-950 font-bold px-4 py-2 rounded-xl text-[10px] uppercase tracking-wider cursor-pointer"
                  >
                    Ir al Panel de Control a Ingresar
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                
                {errorMsg && (
                  <div className="p-3 bg-red-950/40 border border-red-500/20 text-red-300 text-[10px] rounded-xl font-bold">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="block text-[9.5px] uppercase font-bold text-neutral-450">Nombre de tu Negocio *</label>
                    <div className="relative">
                      <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                      <input
                        type="text"
                        required
                        value={formData.businessName}
                        onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                        placeholder="Ej. Boutique de Maribel SRL"
                        className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  {/* Dedicated To (A que se dedica) */}
                  <div className="space-y-1">
                    <label className="block text-[9.5px] uppercase font-bold text-neutral-450">¿A qué se dedica tu negocio? *</label>
                    <div className="relative">
                      <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                      <input
                        type="text"
                        required
                        value={formData.dedicatedTo}
                        onChange={(e) => setFormData({...formData, dedicatedTo: e.target.value})}
                        placeholder="Ej. Regalos Personalizados u Orfebrería"
                        className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  {/* RNC */}
                  <div className="space-y-1">
                    <label className="block text-[9.5px] uppercase font-bold text-neutral-450">RNC (Opcional)</label>
                    <div className="relative">
                      <Notebook className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                      <input
                        type="text"
                        value={formData.rnc}
                        onChange={(e) => setFormData({...formData, rnc: e.target.value})}
                        placeholder="Ej. 1-0123456-7"
                        className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  {/* Location */}
                  <div className="space-y-1">
                    <label className="block text-[9.5px] uppercase font-bold text-neutral-450">Ubicación física</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        placeholder="Ej. Santo Domingo, Bella Vista"
                        className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  {/* Whatsapp */}
                  <div className="space-y-1">
                    <label className="block text-[9.5px] uppercase font-bold text-neutral-450">Número de WhatsApp *</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                      <input
                        type="tel"
                        required
                        value={formData.whatsapp}
                        onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                        placeholder="Ej. 809-555-0199"
                        className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-1">
                    <label className="block text-[9.5px] uppercase font-bold text-neutral-450">Correo electrónico *</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="maribel@boutique.com"
                        className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>
                </div>

                {/* LOGIN CREDENTIAL BLOCK */}
                <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850 space-y-3.5 mt-2">
                  <div className="flex items-center space-x-1.5 text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                    <Lock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    <span>Establecer Credenciales de Acceso</span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-[9.5px] uppercase font-bold text-neutral-500">ID de Usuario para Ingreso *</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                        <input
                          type="text"
                          required
                          value={formData.username}
                          onChange={(e) => setFormData({...formData, username: e.target.value.replace(/\s+/g, '')})}
                          placeholder="Ej. boutique_maribel (id sin espacios)"
                          className="w-full pl-9 pr-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-rose-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9.5px] uppercase font-bold text-neutral-500">Contraseña Secreta de Sucursal *</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                        <input
                          type="password"
                          required
                          value={formData.password}
                          onChange={(e) => setFormData({...formData, password: e.target.value})}
                          placeholder="Mínimo 4 caracteres"
                          className="w-full pl-9 pr-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t border-neutral-850">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="bg-neutral-950 hover:bg-neutral-850 px-4 py-2 border border-neutral-850 rounded-xl text-neutral-400 font-bold transition"
                  >
                    Cerrar
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold px-5 py-2 rounded-xl transition cursor-pointer font-mono"
                  >
                    ✓ Completar Registro
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </section>
  );
}
