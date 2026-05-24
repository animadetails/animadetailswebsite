import { useState, useMemo, FormEvent } from 'react';
import { 
  Plus, Search, ShoppingBag, Trash2, Printer, CheckCircle, 
  Tag, FileText, Check, AlertCircle, Sparkles, SidebarClose, ArrowLeft, Eye
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { BusinessVault, Product, Invoice, InvoiceItem } from '../lib/vaultStore';

interface VaultInvoicesProps {
  vault: BusinessVault;
  onAddInvoice: (invoice: Invoice) => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
  onUpdateLogo?: (logo: string) => void;
}

export default function VaultInvoices({ vault, onAddInvoice, onShowToast, onUpdateLogo }: VaultInvoicesProps) {
  const [activeTab, setActiveTab] = useState<'crear' | 'historial'>('crear');

  // New Invoice State
  const [customerName, setCustomerName] = useState('');
  const [customerRnc, setCustomerRnc] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Invoice['paymentMethod']>('Transferencia');
  const [description, setDescription] = useState('');
  
  // Cart item: product ID & quantity
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [productSearch, setProductSearch] = useState('');
  
  // Tax options
  const [includeItbis, setIncludeItbis] = useState(true);
  const [includePropina, setIncludePropina] = useState(false);

  // Selected invoice for sidebar previsualisation
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Product Autocomplete suggestion filter
  const productSuggestions = useMemo(() => {
    if (!productSearch) return [];
    const q = productSearch.toLowerCase().trim();
    return vault.inventory.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.sku.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [vault.inventory, productSearch]);

  // Add item to checkout cart helper
  const handleAddToCart = (p: Product) => {
    if (p.stock <= 0) {
      onShowToast(`⚠️ Alerta: El artículo "${p.name}" tiene Stock de Cero. Se venderá sin disponibilidad física.`, 'error');
    }

    setCart(prev => {
      const match = prev.find(item => item.product.id === p.id);
      if (match) {
        if (match.quantity + 1 > p.stock) {
          onShowToast(`⚠️ Solicitud mayor al stock disponible de ${p.stock} unidades.`, 'error');
        }
        return prev.map(item => 
          item.product.id === p.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product: p, quantity: 1 }];
    });
    setProductSearch('');
    onShowToast(`Añadido: ${p.name}`);
  };

  // Adjust Cart qty
  const handleAdjustQuantity = (productId: string, val: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = Math.max(1, item.quantity + val);
          if (newQty > item.product.stock && val > 0) {
            onShowToast(`⚠️ Superas el stock físico disponible (${item.product.stock} unidades)`, 'error');
          }
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  // Remove Cart item
  const handleRemoveFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
    onShowToast('Artículo removido del recibo.');
  };

  // Cart financial summary calculations
  const summary = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const itbis = includeItbis ? subtotal * 0.18 : 0;
    const propina = includePropina ? subtotal * 0.10 : 0;
    const total = subtotal + itbis + propina;
    return { subtotal, itbis, propina, total };
  }, [cart, includeItbis, includePropina]);

  // POS Reset
  const handleClearPOS = () => {
    setCustomerName('');
    setCustomerRnc('');
    setDescription('');
    setCart([]);
    setIncludePropina(false);
    setIncludeItbis(true);
  };

  // Checkout process
  const handleCheckoutSave = (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      onShowToast('Añada artículos al carro de ventas para emitir la factura', 'error');
      return;
    }
    if (!customerName.trim()) {
      onShowToast('Favor digitar un nombre de factura para el cliente', 'error');
      return;
    }

    const consecutive = String((vault.invoices || []).length + 1).padStart(3, '0');
    const invoiceNumber = `FAC-2026-${consecutive}`;

    const items: InvoiceItem[] = cart.map(item => ({
      id: item.product.id,
      name: item.product.name,
      sku: item.product.sku,
      price: item.product.price,
      quantity: item.product.quantity
    }));

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      customerName: customerName.trim(),
      customerRnc: customerRnc.trim() || undefined,
      date: new Date().toISOString().split('T')[0],
      items,
      subtotal: summary.subtotal,
      itbis: summary.itbis,
      propina: summary.propina,
      total: summary.total,
      paymentMethod,
      description: description.trim() || undefined
    };

    onAddInvoice(newInvoice);
    onShowToast(`Factura ${invoiceNumber} emitida y cobrada correctamente.`);
    
    // Automatically previsualize the newly made receipt
    setSelectedInvoice(newInvoice);
    handleClearPOS();
    setActiveTab('historial');
  };

  // ---------------- jspdf DOCUMENT GENERATION ENGINES ----------------

  // Format 1: Elegance Full A4 Legal Invoice
  const generateA4InvoicePDF = (inv: Invoice) => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const primaryColor = [225, 29, 72]; // Rose Pink theme RGB
    const grayDarkColor = [38, 38, 38];

    // Page styling & margins
    doc.setFillColor(252, 252, 252);
    doc.rect(0, 0, 210, 297, 'F');

    // Header Color Accent line
    doc.setFillColor(225, 29, 72);
    doc.rect(0, 0, 210, 8, 'F');

    // Brand Invoice layout shifting for Logo
    let textLeftMargin = 15;
    if (vault.logo) {
      try {
        let fmt = 'PNG';
        if (vault.logo.includes('image/jpeg') || vault.logo.includes('image/jpg')) {
          fmt = 'JPEG';
        }
        // Draw logo at top-left
        doc.addImage(vault.logo, fmt, 15, 14, 16, 16, undefined, 'FAST');
        textLeftMargin = 35; // Shift to make room for logo
      } catch (err) {
        console.error("No se pudo renderizar el logotipo en PDF A4:", err);
      }
    }

    doc.setTextColor(grayDarkColor[0], grayDarkColor[1], grayDarkColor[2]);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(vault.name.toUpperCase(), textLeftMargin, 21);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(115, 115, 115);
    doc.text(`Propietario: ${vault.owner}`, textLeftMargin, 26);
    doc.text('República Dominicana', textLeftMargin, 30);
    doc.text('Contacto: info@animadetails.com', textLeftMargin, 34);

    // Invoice Meta (Receipt corner)
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(125, 16, 70, 24, 3, 3, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('REGISTRO DE FACTURA', 130, 22);

    doc.setFontSize(12);
    doc.setTextColor(23, 23, 23);
    doc.text(`${inv.invoiceNumber}`, 130, 28);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Fecha: ${inv.date}`, 130, 34);

    // Bill To Customer block
    doc.setDrawColor(229, 229, 229);
    doc.line(15, 45, 195, 45);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(115, 115, 115);
    doc.text('ADQUIRIENTE / CLIENTE:', 15, 52);

    doc.setFontSize(11);
    doc.setTextColor(23, 23, 23);
    doc.text(`${inv.customerName}`, 15, 58);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    if (inv.customerRnc) {
      doc.text(`RNC/Cédula: ${inv.customerRnc}`, 15, 63);
    }
    doc.text(`Canal de Pago: ${inv.paymentMethod}`, 15, 68);

    // Line items table headers
    let startY = 78;
    doc.setFillColor(23, 23, 23);
    doc.rect(15, startY, 180, 8, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text('DETALLE DEL ARTÍCULO', 18, startY + 5.5);
    doc.text('CANT', 115, startY + 5.5);
    doc.text('PRECIO UNIT', 135, startY + 5.5);
    doc.text('MONTO TOTAL (RD$)', 165, startY + 5.5);

    // Itemized loop
    let itemY = startY + 8;
    inv.items.forEach((item, idx) => {
      // Alternating list rows colors
      if (idx % 2 === 0) {
        doc.setFillColor(250, 250, 250);
      } else {
        doc.setFillColor(255, 255, 255);
      }
      doc.rect(15, itemY, 180, 8.5, 'F');

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(38, 38, 38);
      // Row details
      doc.text(item.name, 18, itemY + 5.5);
      doc.text(String(item.quantity), 118, itemY + 5.5);
      doc.text(`RD$ ${item.price.toLocaleString('es-DO')}`, 135, itemY + 5.5);
      
      const itemTotal = item.price * item.quantity;
      doc.text(`RD$ ${itemTotal.toLocaleString('es-DO')}`, 168, itemY + 5.5);
      
      itemY += 8.5;
    });

    // Subtotal bottom totals
    let totalsY = itemY + 10;
    doc.setDrawColor(229, 229, 229);
    doc.line(15, totalsY, 195, totalsY);

    totalsY += 5;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(115, 115, 115);
    doc.text('Subtotal:', 125, totalsY + 1);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(23, 23, 23);
    doc.text(`RD$ ${inv.subtotal.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`, 165, totalsY + 1);

    totalsY += 5;
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(115, 115, 115);
    doc.text('ITBIS (18% ITBIS):', 125, totalsY + 1);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(23, 23, 23);
    doc.text(`RD$ ${inv.itbis.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`, 165, totalsY + 1);

    totalsY += 5;
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(115, 115, 115);
    doc.text('Propina Legal (10%):', 125, totalsY + 1);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(23, 23, 23);
    doc.text(`RD$ ${inv.propina.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`, 165, totalsY + 1);

    totalsY += 6;
    doc.setFillColor(225, 29, 72, 0.1);
    doc.rect(120, totalsY, 75, 8.5, 'F');
    
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('TOTAL GENERAL:', 124, totalsY + 5.5);
    doc.text(`RD$ ${inv.total.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`, 158, totalsY + 5.5);

    // Dynamic Invoice description / detail notes text box
    let descriptionSectionHeight = 0;
    if (inv.description) {
      doc.setFillColor(248, 250, 252);
      const splitDesc = doc.splitTextToSize(`DESCRIPCIÓN Y PERSONALIZACIÓN DE FACTURA:\n${inv.description}`, 180);
      const descHeight = (splitDesc.length * 4) + 6;
      let descBoxY = totalsY + 15;
      
      doc.roundedRect(15, descBoxY, 180, descHeight, 1.5, 1.5, 'F');
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(70, 80, 95);
      doc.text(splitDesc, 19, descBoxY + 5);
      
      descriptionSectionHeight = descHeight + 10;
    }

    // Signatures / footer notes
    let signY = totalsY + 25 + descriptionSectionHeight;
    doc.setDrawColor(212, 212, 212);
    doc.line(20, signY, 70, signY);
    doc.line(130, signY, 180, signY);

    doc.setFontSize(7.5);
    doc.setTextColor(150, 150, 150);
    doc.text('Aprobado / Entregado por', 30, signY + 4.5);
    doc.text('Cliente Conforme (Recepción)', 140, signY + 4.5);

    doc.setFontSize(8);
    doc.setFont('Helvetica', 'italic');
    doc.text('¡Gracias por confiar en AnimaDetails! Artículos corporativos grabados con precisión fina.', 105, signY + 25, { align: 'center' });

    doc.save(`${inv.invoiceNumber}_A4_Dominicana.pdf`);
    onShowToast('PDF A4 descargado.');
  };

  // Format 2: Thermal Tape 80mm compact printer format
  const generateThermal80mmPDF = (inv: Invoice) => {
    // Standard compact rolls are 80mm wide. Height is adjusted dynamically.
    const itemsCount = inv.items.length;
    const descHeightEst = inv.description ? Math.ceil(inv.description.length / 35) * 4 + 10 : 0;
    const dynamicHeight = 110 + (itemsCount * 12) + descHeightEst + (vault.logo ? 10 : 0);
    
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [80, Math.max(135, dynamicHeight)]
    });

    // Header centering shifts for custom logo
    let startHeaderY = 12;
    let baseStartY = 33;
    if (vault.logo) {
      try {
        let fmt = 'PNG';
        if (vault.logo.includes('image/jpeg') || vault.logo.includes('image/jpg')) {
          fmt = 'JPEG';
        }
        // Draw centered logo
        doc.addImage(vault.logo, fmt, 34, 4, 12, 12, undefined, 'FAST');
        startHeaderY = 22;
        baseStartY = 43;
      } catch (err) {
        console.error("No se pudo centrar el logo en ticket térmico:", err);
      }
    }

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('*** ANIMA DETAILS ***', 40, startHeaderY, { align: 'center' });
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(vault.name, 40, startHeaderY + 4.5, { align: 'center' });
    doc.text('Taller Personalizaciones RD', 40, startHeaderY + 8.5, { align: 'center' });
    doc.text('Tel: 3PUFF5O6YZL3L1', 40, startHeaderY + 12.5, { align: 'center' });
    doc.text('-------------------------------------------', 40, startHeaderY + 16, { align: 'center' });

    // Invoice identity details
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(`TICKET DE VENTA: ${inv.invoiceNumber}`, 6, baseStartY);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(`Fecha Emisión: ${inv.date}`, 6, baseStartY + 4.5);
    doc.text(`Adquiriente: ${inv.customerName}`, 6, baseStartY + 9);
    let nextOffset = 13.5;
    if (inv.customerRnc) {
      doc.text(`RNC/Cédula: ${inv.customerRnc}`, 6, baseStartY + 13.5);
      nextOffset = 18;
    }
    doc.text(`Método Pago: ${inv.paymentMethod}`, 6, baseStartY + nextOffset);
    doc.text('-------------------------------------------', 40, baseStartY + nextOffset + 3.5, { align: 'center' });

    // Table head
    doc.setFont('Helvetica', 'bold');
    doc.text('CANT x DETALLE', 6, baseStartY + nextOffset + 8);
    doc.text('TOTAL RD$', 74, baseStartY + nextOffset + 8, { align: 'right' });
    doc.text('-------------------------------------------', 40, baseStartY + nextOffset + 11.5, { align: 'center' });

    // Loop
    doc.setFont('Helvetica', 'normal');
    let curY = baseStartY + nextOffset + 15.5;
    inv.items.forEach(item => {
      doc.setFont('Helvetica', 'bold');
      doc.text(`${item.quantity} x ${item.name.substring(0, 22)}`, 6, curY);
      doc.setFont('Helvetica', 'normal');
      doc.text(`  @ RD$ ${item.price.toLocaleString('es-DO')}`, 6, curY + 4);
      
      const sub = item.price * item.quantity;
      doc.text(`RD$ ${sub.toLocaleString('es-DO')}`, 74, curY, { align: 'right' });
      curY += 8.5;
    });

    doc.text('-------------------------------------------', 40, curY, { align: 'center' });
    curY += 4.5;

    // Financial calculations
    doc.text('Subtotal:', 6, curY);
    doc.text(`RD$ ${inv.subtotal.toLocaleString('es-DO')}`, 74, curY, { align: 'right' });
    
    curY += 4;
    doc.text('ITBIS (18%):', 6, curY);
    doc.text(`RD$ ${inv.itbis.toLocaleString('es-DO')}`, 74, curY, { align: 'right' });

    curY += 4;
    doc.text('Propina Legal (10%):', 6, curY);
    doc.text(`RD$ ${inv.propina.toLocaleString('es-DO')}`, 74, curY, { align: 'right' });

    curY += 5.5;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('TOTAL TICKET RD$:', 6, curY);
    doc.text(`RD$ ${inv.total.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`, 74, curY, { align: 'right' });

    // Append custom description of transaction
    if (inv.description) {
      curY += 6;
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7);
      doc.text('Detalles / Personalización:', 6, curY);
      
      curY += 3.5;
      doc.setFont('Helvetica', 'normal');
      const wrappedDesc = doc.splitTextToSize(inv.description, 68);
      doc.text(wrappedDesc, 6, curY);
      curY += (wrappedDesc.length * 3.5);
    }

    curY += 6;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text('-------------------------------------------', 40, curY, { align: 'center' });

    curY += 5;
    doc.setFont('Helvetica', 'italic');
    doc.setFontSize(7);
    doc.text('¡Gracias por su compra en AnimaDetails!', 40, curY, { align: 'center' });
    doc.text('Conserve este ticket para devoluciones de grabado.', 40, curY + 3.5, { align: 'center' });

    doc.save(`${inv.invoiceNumber}_Ticket_80mm.pdf`);
    onShowToast('Ticket térmico 80mm descargado.');
  };

  return (
    <div className="space-y-6 text-neutral-100 animate-fade-in relative z-10 pb-12">
      
      {/* Tab Switcher navigation */}
      <div className="flex border-b border-neutral-800">
        <button
          onClick={() => setActiveTab('crear')}
          className={`px-5 py-3 text-xs uppercase tracking-widest font-bold border-b-2 transition-colors duration-150 cursor-pointer ${
            activeTab === 'crear' 
              ? 'border-rose-500 text-rose-450 bg-neutral-900/10' 
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          🧾 Terminal POS Facturación
        </button>
        <button
          onClick={() => setActiveTab('historial')}
          className={`px-5 py-3 text-xs uppercase tracking-widest font-bold border-b-2 transition-colors duration-150 cursor-pointer ${
            activeTab === 'historial' 
              ? 'border-rose-500 text-rose-450 bg-neutral-900/10' 
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          📂 Historial de Ventas ({ (vault.invoices || []).length })
        </button>
      </div>

      {/* VIEW 1: RETAIL TERMINAL POS */}
      {activeTab === 'crear' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* POS Catalog autocompletion select & Customer specifications */}
          <div className="lg:col-span-7 bg-neutral-950 p-5 rounded-3xl border border-neutral-850 space-y-5">
            
            {/* Header with Company Logo & Name */}
            <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-neutral-900/40 rounded-2xl border border-neutral-850/80 gap-4">
              <div className="flex items-center space-x-3 text-left">
                {vault.logo ? (
                  <img 
                    src={vault.logo} 
                    alt="Logo Empresa" 
                    className="h-10 w-10 object-contain rounded-xl bg-neutral-950 p-1 border border-neutral-800" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-xl bg-rose-600/10 border border-rose-550/30 flex items-center justify-center text-rose-455 font-serif font-bold text-xs shadow-inner">
                    {vault.name.substring(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <span className="block text-[10px] font-bold text-rose-500 uppercase tracking-widest">Vault Activo</span>
                  <h4 className="text-xs font-bold text-neutral-200 uppercase tracking-wide">{vault.name}</h4>
                  <span className="block text-[9px] text-neutral-500">{vault.owner}</span>
                </div>
              </div>

              {/* Logo upload trigger */}
              <div className="relative overflow-hidden cursor-pointer bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 px-3 py-1.5 rounded-xl text-[10px] uppercase tracking-wider font-bold text-neutral-400 hover:text-white transition-colors">
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 500000) {
                      onShowToast('⚠️ El logotipo supera el límite recomendado de 500KB para base de datos local', 'error');
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      const base64 = event.target?.result as string;
                      if (onUpdateLogo) {
                        onUpdateLogo(base64);
                        onShowToast('✓ Logotipo de la empresa actualizado correctamente', 'success');
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <span>✓ Subir Logo .PNG</span>
              </div>
            </div>

            <div>
              <span className="block text-[10px] font-bold text-rose-500 uppercase tracking-widest">Nueva Venta</span>
              <h3 className="text-sm font-bold text-neutral-200 mt-0.5">Datos del Adquiriente de la Factura</h3>
            </div>

            {/* Form customer name & RNC */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">Nombre del Cliente / Corporación</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. Laura Almonte Pérez SRL"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">RNC / Cédula Fiscal (Opcional)</label>
                <input
                  type="text"
                  value={customerRnc}
                  onChange={(e) => setCustomerRnc(e.target.value)}
                  placeholder="Ej. 131-12345-6"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white font-mono focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            {/* Factura overall description input */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">Descripción de Personalización & Detalles (Todo el Trabajo)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej. Personalización detallada: Grabado láser profundo del logotipo de la empresa en el centro con tipografía cursiva. Términos de entrega 48 horas..."
                rows={2}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-rose-500 resize-none"
              />
            </div>

            {/* Product search box */}
            <div className="border-t border-neutral-900 pt-5 space-y-2">
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Búsqueda Automática de Artículos</label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Escribe el nombre de artículo o SKU para escanear catálogo..."
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 pl-10 pr-4 py-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-rose-500"
                />
              </div>

              {/* Autocomplete suggestion drop panel */}
              {productSuggestions.length > 0 && (
                <div className="bg-neutral-900 border border-neutral-800 divide-y divide-neutral-800 rounded-xl overflow-hidden shadow-2xl relative z-20">
                  {productSuggestions.map(p => (
                    <div 
                      key={p.id}
                      onClick={() => handleAddToCart(p)}
                      className="p-3 text-xs flex items-center justify-between hover:bg-rose-600/10 cursor-pointer transition-colors"
                    >
                      <div>
                        <span className="block font-bold text-neutral-100">{p.name}</span>
                        <span className="block text-[9px] text-neutral-500 uppercase mt-0.5 font-mono">SKU: {p.sku} • Stock: {p.stock} Disponible</span>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">RD$ {p.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Items breakdown list for POS layout */}
            <div className="border-t border-neutral-900 pt-5 space-y-3">
              <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Elementos en el Recibo</span>
              
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center text-neutral-600 italic font-light text-xs border border-dashed border-neutral-850 rounded-2xl">
                  <ShoppingBag className="h-6 w-6 text-neutral-700 mb-2" />
                  <span>El recibo visual está vacío. Busca un producto para añadirlo al checkout actual.</span>
                </div>
              ) : (
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {cart.map(item => {
                    const rowTotal = item.product.price * item.quantity;
                    return (
                      <div key={item.product.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-2xl bg-neutral-900/60 border border-neutral-850 hover:bg-neutral-900 transition-colors gap-3">
                        <div className="flex items-center space-x-2.5">
                          <span className="h-7 w-7 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center justify-center font-mono text-[9px] font-bold text-neutral-400 uppercase">
                            {item.product.sku.substring(0, 2)}
                          </span>
                          <div>
                            <span className="block text-xs font-bold text-neutral-200 line-clamp-1">{item.product.name}</span>
                            <span className="block text-[9px] font-mono text-neutral-500 uppercase mt-0.5">SKU: {item.product.sku} • RD$ {item.product.price.toLocaleString()}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between sm:justify-end gap-5">
                          {/* Quantity selectors */}
                          <div className="flex items-center space-x-1.5">
                            <button
                              type="button"
                              onClick={() => handleAdjustQuantity(item.product.id, -1)}
                              className="h-6 w-6 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center font-bold text-xs cursor-pointer"
                            >
                              -
                            </button>
                            <span className="font-mono text-xs text-neutral-200 font-bold w-6 text-center">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => handleAdjustQuantity(item.product.id, 1)}
                              className="h-6 w-6 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center font-bold text-xs cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                          
                          {/* Row Total */}
                          <span className="font-mono text-xs font-bold text-neutral-200 w-24 text-right">RD$ {rowTotal.toLocaleString()}</span>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => handleRemoveFromCart(item.product.id)}
                            className="p-1 text-neutral-500 hover:text-rose-500 rounded cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* POS RIGHT SIDEBAR: Total summary & Payment processing */}
          <div className="lg:col-span-5 bg-neutral-950 p-5 rounded-3xl border border-neutral-850 space-y-5">
            <div>
              <span className="block text-[10px] font-bold text-rose-500 uppercase tracking-widest">Liquidación y Pago</span>
              <h3 className="text-sm font-bold text-neutral-200 mt-0.5">Control de Caja e ITBIS</h3>
            </div>

            {/* Calculations Breakdown */}
            <div className="text-xs bg-neutral-900/40 p-4 rounded-2xl border border-neutral-850/80 space-y-3.5">
              <div className="flex justify-between">
                <span className="text-neutral-400 font-light">Subtotal Base</span>
                <span className="font-mono font-bold text-white">RD$ {summary.subtotal.toLocaleString('es-DO', { minimumFractionDigits: 2 })}</span>
              </div>
              
              {/* ITBIS option */}
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeItbis}
                    onChange={(e) => setIncludeItbis(e.target.checked)}
                    className="h-3.5 w-3.5 rounded bg-neutral-950 text-rose-500 focus:ring-0 cursor-pointer border-neutral-800"
                  />
                  <span className="text-neutral-400 font-light text-[11px]">ITBIS Estatal DGII (18%)</span>
                </label>
                <span className="font-mono font-bold text-neutral-300">RD$ {summary.itbis.toLocaleString('es-DO', { minimumFractionDigits: 2 })}</span>
              </div>

              {/* Dominican Propina option */}
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includePropina}
                    onChange={(e) => setIncludePropina(e.target.checked)}
                    className="h-3.5 w-3.5 rounded bg-neutral-950 text-rose-500 focus:ring-0 cursor-pointer border-neutral-800"
                  />
                  <span className="text-neutral-400 font-light text-[11px]">Propina de Ley Opcional (10%)</span>
                </label>
                <span className="font-mono font-bold text-neutral-300">RD$ {summary.propina.toLocaleString('es-DO', { minimumFractionDigits: 2 })}</span>
              </div>

              <div className="border-t border-neutral-800 pt-3.5 flex justify-between">
                <span className="font-bold text-neutral-300 text-xs">Total del Recibo</span>
                <span className="font-mono text-sm font-bold text-rose-450 border-b border-rose-400 border-double">
                  RD$ {summary.total.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="text-xs space-y-1.5">
              <label className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest">Canal o Canal de Pago Recibido</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as Invoice['paymentMethod'])}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white focus:outline-none appearance-none cursor-pointer text-xs"
              >
                <option value="Transferencia">Transferencia Bancaria (BPD, Reservas, BHD)</option>
                <option value="Tarjeta">Tarjeta de Crédito / Débito (POS Terrestre)</option>
                <option value="Efectivo">Efectivo Físico Caja</option>
              </select>
            </div>

            {/* Save sale action */}
            <form onSubmit={handleCheckoutSave}>
              <button
                type="submit"
                disabled={cart.length === 0}
                className="w-full bg-rose-600 hover:bg-rose-500 disabled:bg-neutral-800 text-white font-bold py-3 px-4 rounded-xl text-xs transition duration-150 shadow-lg shadow-rose-950/10 cursor-pointer disabled:cursor-not-allowed uppercase tracking-wider flex items-center justify-center space-x-2"
              >
                <CheckCircle className="h-4.5 w-4.5 text-rose-250" />
                <span>Emitir y Cobrar Venta</span>
              </button>
            </form>

            <button
              onClick={handleClearPOS}
              className="w-full border border-neutral-900 hover:border-neutral-800 bg-neutral-900/30 text-neutral-400 hover:text-white font-bold py-2 px-3 text-[10.5px] rounded-xl transition cursor-pointer"
            >
              Borrar Entrada Actual
            </button>
          </div>

        </div>
      )}

      {/* VIEW 2: HISTORIAL DE VENTAS */}
      {activeTab === 'historial' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start relative z-10">
          
          {/* Main List */}
          <div className="lg:col-span-8 bg-neutral-950 p-5 rounded-3xl border border-neutral-850">
            <h3 className="text-sm font-bold uppercase tracking-wider text-rose-450 mb-4">Registro Histórico de Facturas Emitidas</h3>

            {(vault.invoices || []).length === 0 ? (
              <div className="text-center py-10 text-neutral-500 italic text-xs font-light">
                No se han registrado facturas ni cobros en esta base de datos de Vault.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-light">
                  <thead className="bg-neutral-900 text-neutral-400 text-[9.5px] font-bold uppercase tracking-widest h-10">
                    <tr>
                      <th className="pl-4">Factura No.</th>
                      <th>Fecha</th>
                      <th>Cliente</th>
                      <th>Canal Pagos</th>
                      <th>Monto Neto</th>
                      <th className="pr-4 text-right">Previsualización</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-850 text-neutral-300">
                    {(vault.invoices || []).map(inv => (
                      <tr key={inv.id} className="hover:bg-neutral-900/35 h-12 transition">
                        <td className="pl-4 font-mono font-bold text-neutral-200">{inv.invoiceNumber}</td>
                        <td className="font-mono text-neutral-400">{inv.date}</td>
                        <td className="font-semibold text-white truncate max-w-[150px]">{inv.customerName}</td>
                        <td>
                          <span className="bg-neutral-900 text-neutral-400 px-2 py-0.5 rounded-lg border border-neutral-800 font-medium text-[9px]">
                            {inv.paymentMethod}
                          </span>
                        </td>
                        <td className="font-mono text-neutral-100 font-bold">RD$ {inv.total.toLocaleString()}</td>
                        <td className="pr-4 text-right">
                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="inline-flex h-7 px-2.5 items-center justify-center rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-neutral-850 text-rose-450 text-[10px] font-bold tracking-wider transition uppercase cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1" />
                            <span>Ver</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* SIDEBAR PREVISUALISER DRAWER */}
          <div className="lg:col-span-4 bg-neutral-950 p-5 rounded-3xl border border-neutral-850 space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-rose-450">Previsualizador de Ticket de Venta</h3>
            
            {!selectedInvoice ? (
              <div className="flex flex-col items-center justify-center p-12 text-center text-neutral-600 italic font-light text-xs border border-neutral-850 rounded-2xl">
                <FileText className="h-8 w-8 text-neutral-700 mb-2" />
                <span>Haz clic en "Ver" sobre cualquier factura del historial para ver el desglose fiscal y descargar comprobantes PDF autorizados.</span>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in text-xs">
                
                {/* Simulated Thermal Ticket Visual Frame */}
                <div className="bg-neutral-900 p-4 rounded-2xl border border-neutral-800 space-y-3 font-mono text-[10px] text-neutral-300 shadow-inner">
                  <div className="text-center font-bold">
                    <span className="block text-white text-xs">{vault.name.toUpperCase()}</span>
                    <span className="block text-neutral-500 font-light text-[9px] uppercase tracking-widest mt-0.5">Taller Personalizado RD</span>
                  </div>
                  
                  <div className="border-t border-dashed border-neutral-800 pt-2 space-y-1">
                    <div><span className="text-neutral-550">FACTURA NO:</span> <strong className="text-neutral-250">{selectedInvoice.invoiceNumber}</strong></div>
                    <div><span className="text-neutral-550">CLIENTE:</span> <span className="text-white">{selectedInvoice.customerName}</span></div>
                    {selectedInvoice.customerRnc && (
                      <div><span className="text-neutral-550">RNC/CÉDULA:</span> <span className="text-white">{selectedInvoice.customerRnc}</span></div>
                    )}
                    <div><span className="text-neutral-550">FECHA:</span> <span className="text-neutral-350">{selectedInvoice.date}</span></div>
                    <div><span className="text-neutral-550">CANAL PAGO:</span> <span className="text-neutral-350">{selectedInvoice.paymentMethod}</span></div>
                    {selectedInvoice.description && (
                      <div className="border-t border-dashed border-neutral-800 pt-1.5 mt-1.5 text-[9px] text-neutral-400">
                        <span className="text-neutral-500 block text-[8px] font-bold">DESCRIPCIÓN / DETALLES OFICIO:</span>
                        <p className="whitespace-pre-wrap leading-tight mt-0.5 text-neutral-300 font-sans">{selectedInvoice.description}</p>
                      </div>
                    )}
                  </div>

                  {/* Line items simulated */}
                  <div className="border-t border-dashed border-neutral-800 pt-2 py-1 space-y-1.5">
                    <div className="flex justify-between font-bold text-neutral-500">
                      <span>CANT x ARTÍCULO</span>
                      <span>TOTAL RD$</span>
                    </div>
                    {selectedInvoice.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-[9.5px]">
                        <span>{item.quantity} x {item.name.substring(0, 18)}</span>
                        <span>RD$ {(item.quantity * item.price).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  {/* Cumulative Math summary */}
                  <div className="border-t border-dashed border-neutral-800 pt-2 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-neutral-500">SUBTOTAL</span>
                      <span>RD$ {selectedInvoice.subtotal.toLocaleString('es-DO')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">ITBIS (18%)</span>
                      <span>RD$ {selectedInvoice.itbis.toLocaleString('es-DO')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">PROPINA (10%)</span>
                      <span>RD$ {selectedInvoice.propina.toLocaleString('es-DO')}</span>
                    </div>
                    <div className="flex justify-between font-bold text-xs text-rose-450 border-t border-neutral-800 pt-1 mt-1">
                      <span>TOTAL COBRADO</span>
                      <span>RD$ {selectedInvoice.total.toLocaleString('es-DO')}</span>
                    </div>
                  </div>
                </div>

                {/* Print button controls */}
                <div className="space-y-2">
                  <span className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest">Descargar Comprobantes de Venta</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => generateA4InvoicePDF(selectedInvoice)}
                      className="flex items-center justify-center space-x-1.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 py-2.5 rounded-xl text-[11px] font-bold tracking-wider transition cursor-pointer"
                    >
                      <Printer className="h-4 w-4 text-rose-500" />
                      <span>Elegante A4</span>
                    </button>
                    
                    <button
                      onClick={() => generateThermal80mmPDF(selectedInvoice)}
                      className="flex items-center justify-center space-x-1.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 py-2.5 rounded-xl text-[11px] font-bold tracking-wider transition cursor-pointer"
                    >
                      <Printer className="h-4 w-4 text-emerald-500" />
                      <span>Ticket 80mm</span>
                    </button>
                  </div>
                </div>

              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
