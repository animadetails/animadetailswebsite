import { useState, FormEvent } from 'react';
import { Mail, Phone, Calendar, Send, CheckCircle2, Sparkles, Instagram } from 'lucide-react';
import { SiteConfig, ContactSubmission } from '../types';
import { api } from '../lib/supabase';

interface ContactFormProps {
  config: SiteConfig;
}

export default function ContactForm({ config }: ContactFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: config.services[0]?.title || 'Artículos de Uso Diario',
    date: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorText, setErrorText] = useState('');

  const services = config.services.map(s => s.title);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorText('');

    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      setErrorText('Por favor completa todos los campos requeridos (*).');
      return;
    }

    setIsSubmitting(true);

    try {
      const submission: ContactSubmission = {
        id: `lead-${Date.now()}`,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        service: formData.service,
        date: formData.date || new Date().toISOString().split('T')[0],
        message: formData.message,
        status: 'Nuevo',
        createdAt: new Date().toISOString()
      };

      await api.addContactSubmission(submission);
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        service: config.services[0]?.title || 'Artículos de Uso Diario',
        date: '',
        message: ''
      });
    } catch (e) {
      setErrorText('Ocurrió un error al enviar el formulario. Inténtalo de nuevo.');
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const accentTextColor = `text-${config.accentColor || 'rose-600'}`;
  const accentBgColor = `bg-${config.accentColor || 'rose-600'}`;
  const accentFocusRing = `focus:ring-${config.accentColor || 'rose-600'} focus:border-${config.accentColor || 'rose-600'}`;

  // Direct contact credentials
  const phoneRaw = "8094492390";
  const phoneFormatted = "809-449-2390";

  return (
    <section id="contacto" className="bg-neutral-900 py-24 sm:py-32 scroll-mt-6 text-white relative">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-neutral-950 rounded-3xl p-8 lg:p-12 border border-neutral-800 shadow-2xl relative overflow-hidden">
            {/* Background design ornaments */}
            <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-rose-500/5 blur-2xl" />
            
            {/* Left side card context */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <span className={`text-xs uppercase font-semibold tracking-wider ${accentTextColor} flex items-center gap-1.5`}>
                  <Sparkles className="h-4 w-4" />
                  Hablemos de tu Proyecto
                </span>
                <h3 className="text-3xl font-serif font-light text-white tracking-tight mt-3">
                  ¿Listo para crear algo único?
                </h3>
                <p className="mt-4 text-sm text-neutral-400 font-light leading-relaxed">
                  Completa el formulario indicando la fecha estimada de entrega y el tipo de artículo personalizado que requieres. Nos pondremos en contacto contigo en menos de 24 horas laborables.
                </p>
              </div>

              {/* Direct channels of communication */}
              <div className="mt-8 space-y-4">
                <a 
                  href="https://wa.me/message/3PUFF5O6YZL3L1" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center space-x-4 p-3.5 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 hover:border-emerald-500/45 hover:bg-neutral-900 transition-all group"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-neutral-500 uppercase tracking-wider">WhatsApp Directo</span>
                    <span className="block text-sm font-semibold text-neutral-200 mt-0.5 group-hover:text-emerald-400 transition-colors">Chat de WhatsApp</span>
                  </div>
                </a>

                <a 
                  href="https://www.instagram.com/animadetails" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center space-x-4 p-3.5 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 hover:border-rose-500/45 hover:bg-neutral-900 transition-all group"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 group-hover:bg-rose-500 group-hover:text-white transition-all">
                    <Instagram className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-neutral-500 uppercase tracking-wider">Instagram Oficial</span>
                    <span className="block text-sm font-semibold text-neutral-200 mt-0.5 group-hover:text-rose-400 transition-colors">@animadetails</span>
                  </div>
                </a>

                {/* WhatsApp QR code section */}
                <div className="p-4 rounded-2xl bg-neutral-900/40 border border-neutral-800/80 flex flex-col items-center text-center space-y-3">
                  <span className={`block text-[10px] font-bold ${accentTextColor} uppercase tracking-widest`}>Escanea Nuestro QR</span>
                  <div className="p-2.5 bg-white rounded-xl shadow-inner max-w-[145px] transition-transform hover:scale-105 duration-300">
                    <img 
                      src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=https%3A%2F%2Fwa.me%2Fmessage%2F3PUFF5O6YZL3L1"
                      alt="WhatsApp QR Code AnimaDetails"
                      referrerPolicy="no-referrer"
                      className="h-28 w-28 object-contain"
                    />
                  </div>
                  <p className="text-[10px] text-neutral-400 font-light leading-snug">
                    Usa la cámara de tu móvil para chatear directamente con nosotros.
                  </p>
                </div>
              </div>

              {/* Location credentials */}
              <p className="text-xs text-neutral-500 font-light mt-8">
                Diseño, impresión fina y artículos personalizados con base en Santo Domingo, República Dominicana.
              </p>
            </div>

            {/* Right side card form fields */}
            <div className="lg:col-span-7">
              {submitted ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12 rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/45 px-6 animate-fade-in">
                  <div className={`flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 ${accentTextColor} mb-6`}>
                    <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                  </div>
                  <h4 className="text-xl font-serif font-light text-neutral-100">¡Tu solicitud de cotización ha sido enviada!</h4>
                  <p className="text-sm text-neutral-400 font-light mt-3 max-w-sm">
                    Gracias por confiar en AnimaDetails. Nuestro equipo de atención revisará tu solicitud de entrega y coordinará tu cotización personalizada de inmediato.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-8 rounded-full border border-neutral-800 px-6 py-2.5 text-xs font-semibold text-neutral-300 hover:text-white hover:border-neutral-700 transition-all cursor-pointer"
                  >
                    Enviar otro mensaje
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {errorText && (
                    <div className="rounded-xl bg-rose-950/20 border border-rose-900/40 p-4 text-xs text-white font-medium">
                      {errorText}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-medium text-neutral-400 uppercase tracking-widest">Nombre Completo *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className={`mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900/40 px-4 py-3 text-sm text-white focus:outline-none ${accentFocusRing} transition-all`}
                        placeholder="Ej. Laura Jiménez"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-neutral-400 uppercase tracking-widest">Teléfono / Celular *</label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className={`mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900/40 px-4 py-3 text-sm text-white focus:outline-none ${accentFocusRing} transition-all`}
                        placeholder="Ej. 809-555-1234"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400 uppercase tracking-widest">Correo Electrónico *</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className={`mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900/40 px-4 py-3 text-sm text-white focus:outline-none ${accentFocusRing} transition-all`}
                      placeholder="laura@ejemplo.com"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-medium text-neutral-400 uppercase tracking-widest">Tipo de Artículo *</label>
                      <select
                        value={formData.service}
                        onChange={(e) => setFormData({...formData, service: e.target.value})}
                        className={`mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900/40 px-3 py-3 text-sm text-white focus:outline-none ${accentFocusRing} transition-all appearance-none cursor-pointer`}
                      >
                        {services.map((srv, idx) => (
                          <option key={idx} value={srv} className="bg-neutral-950 text-neutral-100">{srv}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-neutral-400 uppercase tracking-widest">Fecha de Entrega Estimada</label>
                      <div className="relative">
                        <input
                          type="date"
                          value={formData.date}
                          onChange={(e) => setFormData({...formData, date: e.target.value})}
                          className={`mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900/40 px-4 py-3 text-sm text-white focus:outline-none ${accentFocusRing} transition-all [color-scheme:dark]`}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400 uppercase tracking-widest">Cuéntanos sobre tu idea (Artículos, Cantidades, Grabado) *</label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      className={`mt-1.5 block w-full rounded-xl border border-neutral-800 bg-neutral-900/40 px-4 py-3 text-sm text-white focus:outline-none ${accentFocusRing} transition-all resize-none`}
                      placeholder="Ej. Deseo cotizar 50 agendas grabadas en piel, 100 tazas personalizadas con el logo de mi marca y etiquetas adhesivas redonadas."
                    />
                  </div>

                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full group flex items-center justify-center space-x-2 rounded-xl ${accentBgColor} px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-50`}
                    >
                      <img src="https://animadetails.com/wp-content/uploads/2026/05/Anima-Logo-Flor.png" alt="Anima Logo" referrerPolicy="no-referrer" className="h-4 w-4 object-contain invert brightness-0" />
                      <span>{isSubmitting ? 'Enviando petición...' : 'Enviar Solicitud de Cotización'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
