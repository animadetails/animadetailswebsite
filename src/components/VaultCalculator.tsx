import { useState, useMemo, useEffect, FormEvent } from 'react';
import { 
  Calculator, Percent, DollarSign, Trash2, 
  HelpCircle, Sparkles, FileSpreadsheet, Plus, Check, Copy, Tag, Info, AlertCircle
} from 'lucide-react';
import { BusinessVault } from '../lib/vaultStore';

interface SalesItem {
  id: string;
  description: string;
  price: number;
  extra: string;
}

interface VaultCalculatorProps {
  vault: BusinessVault;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function VaultCalculator({ vault, onShowToast }: VaultCalculatorProps) {
  // --- Price Calculator Form State ---
  const [purchasePrice, setPurchasePrice] = useState<string>('');
  const [materialPrice, setMaterialPrice] = useState<string>('');
  const [pieceQuantity, setPieceQuantity] = useState<string>('1');
  const [gainType, setGainType] = useState<'porcentaje' | 'cantidad'>('porcentaje');
  const [gainValue, setGainValue] = useState<string>('30'); // default 30% or 300 RD$
  const [applyItbis, setApplyItbis] = useState<boolean>(false);

  // --- Sales Table Form & Database state ---
  const [salesItems, setSalesItems] = useState<SalesItem[]>([]);
  
  // Local form for manual sales table addition
  const [descInput, setDescInput] = useState<string>('');
  const [priceInput, setPriceInput] = useState<string>('');
  const [extraInput, setExtraInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Loaded/Sync state
  useEffect(() => {
    const key = `animadetails_price_table_${vault.id}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        setSalesItems(JSON.parse(stored));
      } catch (e) {
        console.error('Error parsing sales list from localstorage', e);
        setSalesItems([]);
      }
    } else {
      // Default initial rows for premium illustration
      const defaults: SalesItem[] = [
        { id: '1', description: 'Termo Grabado 30oz - Diseño Personalizado', price: 1200, extra: 'Grabado láser dos caras completo' },
        { id: '2', description: 'Agenda Cuero A5 - Logo grabado', price: 1500, extra: 'Incluye empaque de regalo y bolígrafo' },
        { id: '3', description: 'Servicio de Sublimación Termo (Solo Mano Obra)', price: 450, extra: 'Cantidad mínima de 12 unidades' }
      ];
      setSalesItems(defaults);
      localStorage.setItem(key, JSON.stringify(defaults));
    }
  }, [vault.id]);

  // Save changes to localStorage on edit
  const saveItemsLocal = (items: SalesItem[]) => {
    setSalesItems(items);
    localStorage.setItem(`animadetails_price_table_${vault.id}`, JSON.stringify(items));
  };

  // --- Calculations ---
  const rawPurchase = parseFloat(purchasePrice) || 0;
  const rawMaterial = parseFloat(materialPrice) || 0;
  const rawGainVal = parseFloat(gainValue) || 0;
  const rawQuantity = Math.max(1, parseInt(pieceQuantity) || 1);

  const totalCostUnit = useMemo(() => {
    return rawPurchase + rawMaterial;
  }, [rawPurchase, rawMaterial]);

  const totalCostBatch = useMemo(() => {
    return totalCostUnit * rawQuantity;
  }, [totalCostUnit, rawQuantity]);

  const results = useMemo(() => {
    let profitUnit = 0;
    if (gainType === 'porcentaje') {
      profitUnit = totalCostUnit * (rawGainVal / 100);
    } else {
      profitUnit = rawGainVal;
    }

    const priceBeforeTaxUnit = totalCostUnit + profitUnit;
    const itbisAmountUnit = applyItbis ? priceBeforeTaxUnit * 0.18 : 0;
    const finalSalePriceUnit = priceBeforeTaxUnit + itbisAmountUnit;

    // Batch calculations
    const profitBatch = profitUnit * rawQuantity;
    const priceBeforeTaxBatch = priceBeforeTaxUnit * rawQuantity;
    const itbisAmountBatch = itbisAmountUnit * rawQuantity;
    const finalSalePriceBatch = finalSalePriceUnit * rawQuantity;
    const totalPurchaseBatch = rawPurchase * rawQuantity;
    const totalMaterialBatch = rawMaterial * rawQuantity;

    // Financial margins
    const markupPercent = totalCostUnit > 0 ? (profitUnit / totalCostUnit) * 100 : 0;
    const marginPercent = finalSalePriceUnit > 0 ? (profitUnit / finalSalePriceUnit) * 100 : 0;

    return {
      profitUnit,
      priceBeforeTaxUnit,
      itbisAmountUnit,
      finalSalePriceUnit,
      
      profitBatch,
      priceBeforeTaxBatch,
      itbisAmountBatch,
      finalSalePriceBatch,
      totalPurchaseBatch,
      totalMaterialBatch,

      markupPercent,
      marginPercent
    };
  }, [totalCostUnit, gainType, rawGainVal, applyItbis, rawQuantity]);

  // --- Action Handlers ---
  const handleAddManualItem = (e: FormEvent) => {
    e.preventDefault();
    if (!descInput.trim()) {
      onShowToast('Especifica una descripción para tu artículo de venta', 'error');
      return;
    }
    const parsedPrice = parseFloat(priceInput);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      onShowToast('Ingresa un precio de venta válido', 'error');
      return;
    }

    const newItem: SalesItem = {
      id: `it-${Date.now()}`,
      description: descInput.trim(),
      price: parsedPrice,
      extra: extraInput.trim() || 'Ninguno'
    };

    const newItems = [newItem, ...salesItems];
    saveItemsLocal(newItems);
    onShowToast('Producto registrado correctamente en tu tabla de ventas');
    
    // reset form fields
    setDescInput('');
    setPriceInput('');
    setExtraInput('');
  };

  // Autofill calculated price to Sales Form
  const handleSendToTable = () => {
    const qtySuffix = rawQuantity > 1 ? ` (Lote x${rawQuantity} unds)` : '';
    const defaultDesc = `Artículo Calculado (${totalCostUnit > 0 ? 'Costo RD$' + totalCostUnit.toFixed(2) : 'Nuevo SKU'})${qtySuffix}`;
    setDescInput(defaultDesc);
    setPriceInput(results.finalSalePriceUnit.toFixed(2));
    setExtraInput(
      gainType === 'porcentaje' 
        ? `Margen del ${rawGainVal}%${rawQuantity > 1 ? ` - Total Lote: RD$ ${results.finalSalePriceBatch.toFixed(2)}` : ''}` 
        : `Ganancia RD$ ${rawGainVal}${rawQuantity > 1 ? ` - Total Lote: RD$ ${results.finalSalePriceBatch.toFixed(2)}` : ''}`
    );
    onShowToast('Valores unitarios enviados al formulario con referencias del lote. Completa los detalles y pulsa Guardar');
  };

  const handleDeleteItem = (id: string, name: string) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${name}" de tu lista de ventas?`)) return;
    const updated = salesItems.filter(item => item.id !== id);
    saveItemsLocal(updated);
    onShowToast('Artículo eliminado con éxito');
  };

  // CSV table export
  const handleExportCSV = () => {
    if (salesItems.length === 0) {
      onShowToast('No hay filas para exportar', 'error');
      return;
    }

    let csvContent = '\uFEFF'; // UTF-8 BOM
    csvContent += 'Descripción,Precio (RD$),Variaciones / Extra\n';
    
    salesItems.forEach(item => {
      const sanitizedDesc = item.description.replace(/"/g, '""');
      const sanitizedExtra = item.extra.replace(/"/g, '""');
      csvContent += `"${sanitizedDesc}",${item.price},"${sanitizedExtra}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `lista_precios_${vault.name.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('Reporte de tabla exportado correctamente (CSV)');
  };

  // Copy values helpers
  const handleCopyPrice = (value: number) => {
    navigator.clipboard.writeText(value.toFixed(2));
    onShowToast('✓ Precio copiado al portapapeles');
  };

  // Filtered Sales database list
  const filteredItems = useMemo(() => {
    return salesItems.filter(item => 
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.extra.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [salesItems, searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in pb-12 text-xs">
      
      {/* Title Header Block */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-950 p-5 rounded-3xl border border-neutral-850">
        <div>
          <span className="block text-[10px] font-bold text-rose-500 uppercase tracking-widest">Pricing & Costing Suite</span>
          <h2 className="text-xl font-serif text-white font-light mt-1">Calculador de Precios & Catálogo de Ventas</h2>
          <p className="text-[10.5px] text-neutral-400 font-light mt-1 max-w-xl">
            Optimiza el margen comercial de tus productos. Estima de forma precisa el precio sugerido de venta 
            consolidando tus costos primarios de compra con los materiales adicionales empleados, y agrégalos a tu base de datos de consulta rápida.
          </p>
        </div>

        <div className="bg-neutral-900 px-4 py-3 rounded-2xl border border-neutral-800 text-center shrink-0 w-full sm:w-auto">
          <span className="block text-[9px] text-neutral-500 uppercase font-bold tracking-widest">Artículos en Catálogo</span>
          <span className="block text-xl font-mono font-bold text-rose-450 mt-1">
            {salesItems.length} Registrados
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: INTERACTIVE PRICE CALCULATOR FORM */}
        <section className="lg:col-span-5 bg-neutral-950 p-5 rounded-3xl border border-neutral-850 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-rose-455">
              <Calculator className="h-4.5 w-4.5 text-rose-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400">Parámetros de Costo y Utilidad</h3>
            </div>
            
            <p className="text-[10px] text-neutral-500 font-light leading-normal">
              Digita los valores netos de tu proveedor e incluye los insumos adicionales (cintas, cajas, tintas, grabados, etc.).
            </p>

            <div className="space-y-3.5 pt-1">
              {/* Buy Cost */}
              <div>
                <label className="block text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1">
                  Precio de Compra Primitivo / Unidad (RD$)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-500 font-mono text-xs">
                    RD$
                  </span>
                  <input
                    type="number"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="any"
                    className="w-full pl-12 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-white focus:outline-none focus:border-rose-400 transition font-mono text-sm"
                  />
                </div>
                <span className="block text-[9px] text-neutral-500 mt-1">Costo neto de adquisición del artículo base de tu proveedor.</span>
              </div>

              {/* Material Extras Cost */}
              <div>
                <label className="block text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1">
                  Precio del Material / Insumos / Personalización (RD$)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-500 font-mono text-xs">
                    RD$
                  </span>
                  <input
                    type="number"
                    value={materialPrice}
                    onChange={(e) => setMaterialPrice(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="any"
                    className="w-full pl-12 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-white focus:outline-none focus:border-rose-400 transition font-mono text-sm"
                  />
                </div>
                <span className="block text-[9px] text-neutral-500 mt-1">Cintas, stickers, empaques, vinilos, tintas, mermas u otros de adorno.</span>
              </div>

              {/* Quantity of pieces */}
              <div>
                <label className="block text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1">
                  Cantidad de Piezas / Unidades en Lote
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-neutral-500 font-mono text-xs">
                    Cant.
                  </span>
                  <input
                    type="number"
                    value={pieceQuantity}
                    onChange={(e) => setPieceQuantity(e.target.value)}
                    placeholder="1"
                    min="1"
                    step="1"
                    className="w-full pl-14 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-white focus:outline-none focus:border-rose-400 transition font-mono text-sm"
                  />
                </div>
                <span className="block text-[9px] text-neutral-500 mt-1">
                  Indica el volumen total de piezas para estimar costos y precios acumulativos de todo el lote.
                </span>
              </div>

              {/* Gain type and value split */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1">
                    Tipo de Ganancia
                  </label>
                  <select
                    value={gainType}
                    onChange={(e) => setGainType(e.target.value as 'porcentaje' | 'cantidad')}
                    className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-2.5 text-white focus:outline-none focus:border-rose-400 transition"
                  >
                    <option value="porcentaje">Porcentaje (%)</option>
                    <option value="cantidad">Cantidad Fija (RD$)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1">
                    {gainType === 'porcentaje' ? 'Utilidad (%)' : 'Ganancia Neta (RD$)'}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-500 font-mono text-xs">
                      {gainType === 'porcentaje' ? '%' : 'RD$'}
                    </span>
                    <input
                      type="number"
                      value={gainValue}
                      onChange={(e) => setGainValue(e.target.value)}
                      placeholder="Ej. 30"
                      className="w-full pl-10 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white focus:outline-none focus:border-rose-400 transition font-mono text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* ITBIS optional toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-xl border border-neutral-850 bg-neutral-950/40">
                <div className="space-y-0.5 pr-2">
                  <span className="block text-[10.5px] font-bold text-white">Aplicar impuesto local (ITBIS 18%)</span>
                  <p className="text-[9.5px] text-neutral-500 font-light">Suma de forma automática el 18% del ITBIS oficial sobre el valor neto final.</p>
                </div>
                <input
                  type="checkbox"
                  checked={applyItbis}
                  onChange={(e) => setApplyItbis(e.target.checked)}
                  className="h-5 w-5 rounded-md accent-rose-500 border-neutral-800 bg-neutral-900 text-rose-500 cursor-pointer"
                />
              </div>

            </div>
          </div>

          {/* SENDS DATA TO TABLE BUTTON */}
          <div className="pt-4 border-t border-neutral-850 mt-6 space-y-2">
            <button
              onClick={handleSendToTable}
              className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer text-xs"
            >
              <Sparkles className="h-4 w-4" />
              <span>✓ Enviar al Formulario de Ventas</span>
            </button>
            <span className="block text-[9.5px] text-center text-neutral-500 font-light">
              Envía el precio de venta final pre-calculado abajo para agregarlo directamente al catálogo.
            </span>
          </div>
        </section>

        {/* CENTER COLUMN: LIVE RESULTS PANEL */}
        <section className="lg:col-span-7 space-y-6">
          
          {/* Main calculated receipt view */}
          <div className="bg-neutral-950 rounded-3xl border border-neutral-850 p-6 space-y-6 relative overflow-hidden">
            {/* Background decorative vector */}
            <div className="absolute top-0 right-0 h-28 w-28 bg-rose-500/5 blur-3xl rounded-full" />
            
            <div className="flex items-center justify-between border-b border-neutral-850 pb-3">
              <span className="text-[10px] uppercase font-bold text-neutral-450 tracking-widest pl-1">
                Boleta de Liquidación Simulada
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] text-emerald-400 font-bold uppercase tracking-wider font-mono">
                Autoretorno Estimado
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-neutral-990 p-3 rounded-2xl border border-neutral-900 border-dashed">
                <div className="flex justify-between items-start">
                  <span className="block text-[9px] text-neutral-500 uppercase tracking-wider font-bold">Costo Compra Base</span>
                  {rawQuantity > 1 && <span className="text-[8px] font-mono text-neutral-500">x{rawQuantity} unds</span>}
                </div>
                <span className="block text-sm font-mono mt-0.5 font-bold text-neutral-200">
                  RD$ {rawPurchase.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                </span>
                {rawQuantity > 1 && (
                  <span className="block text-[10px] font-mono text-neutral-450 mt-0.5">
                    Lote: RD$ {results.totalPurchaseBatch.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                  </span>
                )}
              </div>

              <div className="bg-neutral-990 p-3 rounded-2xl border border-neutral-900 border-dashed">
                <div className="flex justify-between items-start">
                  <span className="block text-[9px] text-neutral-500 uppercase tracking-wider font-bold">Insumos/Materiales</span>
                  {rawQuantity > 1 && <span className="text-[8px] font-mono text-neutral-500">x{rawQuantity} unds</span>}
                </div>
                <span className="block text-sm font-mono mt-0.5 font-bold text-neutral-200">
                  RD$ {rawMaterial.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                </span>
                {rawQuantity > 1 && (
                  <span className="block text-[10px] font-mono text-neutral-450 mt-0.5">
                    Lote: RD$ {results.totalMaterialBatch.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                  </span>
                )}
              </div>

              <div className="bg-neutral-900 p-3 rounded-2xl border border-neutral-800">
                <div className="flex justify-between items-start">
                  <span className="block text-[9px] text-neutral-400 uppercase tracking-wider font-bold">Costo Total Producción</span>
                  {rawQuantity > 1 && <span className="text-[8px] font-mono text-neutral-500">x{rawQuantity} unds</span>}
                </div>
                <span className="block text-sm font-mono mt-0.5 font-bold text-rose-400">
                  RD$ {totalCostUnit.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                </span>
                {rawQuantity > 1 && (
                  <span className="block text-[10px] font-mono text-rose-400/90 mt-0.5 font-bold">
                    Lote: RD$ {totalCostBatch.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                  </span>
                )}
              </div>
            </div>

            <div className="border-t border-b border-neutral-850 py-4 my-2 space-y-2.5">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-[10.5px]">Utilidad Bruta Deseada ({gainType === 'porcentaje' ? `${rawGainVal}%` : 'RD$ Valor Fijo'})</span>
                <strong className="font-mono text-neutral-100 font-semibold text-right">
                  <span className="block">+ RD$ {results.profitUnit.toLocaleString('es-DO', { minimumFractionDigits: 2 })} <span className="text-[9px] text-neutral-500 font-normal">/und</span></span>
                  {rawQuantity > 1 && <span className="block text-[9.5px] text-neutral-400 font-normal">+ RD$ {results.profitBatch.toLocaleString('es-DO', { minimumFractionDigits: 2 })} <span className="text-[8px] text-neutral-500">lote</span></span>}
                </strong>
              </div>

              <div className="flex items-center justify-between text-neutral-400">
                <span className="text-[10.5px]">Precio Neto de Venta (Sin ITBIS)</span>
                <strong className="font-mono text-neutral-100 font-semibold text-right">
                  <span className="block">RD$ {results.priceBeforeTaxUnit.toLocaleString('es-DO', { minimumFractionDigits: 2 })} <span className="text-[9px] text-neutral-500 font-normal">/und</span></span>
                  {rawQuantity > 1 && <span className="block text-[9.5px] text-neutral-400 font-normal">RD$ {results.priceBeforeTaxBatch.toLocaleString('es-DO', { minimumFractionDigits: 2 })} <span className="text-[8px] text-neutral-500">lote</span></span>}
                </strong>
              </div>

              {applyItbis && (
                <div className="flex items-center justify-between text-neutral-400">
                  <span className="text-[10.5px] text-rose-450">Impuesto ITBIS Liquidado (18%)</span>
                  <strong className="font-mono text-rose-400 font-medium text-right">
                    <span className="block">+ RD$ {results.itbisAmountUnit.toLocaleString('es-DO', { minimumFractionDigits: 2 })} <span className="text-[9px] text-neutral-500 font-normal">/und</span></span>
                    {rawQuantity > 1 && <span className="block text-[9.5px] text-rose-400/80 font-normal">+ RD$ {results.itbisAmountBatch.toLocaleString('es-DO', { minimumFractionDigits: 2 })} <span className="text-[8px] text-neutral-500">lote</span></span>}
                  </strong>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {/* Unit suggested price */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-neutral-900 p-4 rounded-2xl border border-neutral-800">
                <div className="space-y-0.5 w-full sm:w-auto">
                  <span className="block text-[10px] text-rose-400 uppercase font-mono font-bold tracking-widest">
                    PRECIO SUGERIDO DE VENTA (POR UNIDAD)
                  </span>
                  <span className="text-[9.5px] text-neutral-500 font-light block leading-normal">
                    Este es el precio sugerido a facturar por cada pieza individual.
                  </span>
                </div>

                <div className="flex items-center space-x-3 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
                  <span className="text-xl font-mono font-bold text-emerald-400 tracking-tight">
                    RD$ {results.finalSalePriceUnit.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyPrice(results.finalSalePriceUnit)}
                    className="p-2 border border-neutral-800 text-neutral-400 hover:text-white rounded-xl hover:bg-neutral-950 transition cursor-pointer"
                    title="Copiar precio unitario sugerido"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Lote cumulative price */}
              {rawQuantity > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-emerald-950/20 p-4 rounded-2xl border border-emerald-500/20 animate-fade-in">
                  <div className="space-y-0.5 w-full sm:w-auto">
                    <span className="block text-[10px] text-emerald-400 uppercase font-mono font-bold tracking-widest">
                      VALOR TOTAL SUGERIDO DEL LOTE ({rawQuantity} piezas)
                    </span>
                    <span className="text-[9.5px] text-neutral-400 font-light block leading-normal">
                      Suma total sugerida de venta para el lote completo de piezas calculado.
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
                    <span className="text-xl font-mono font-bold text-emerald-400 tracking-tight">
                      RD$ {results.finalSalePriceBatch.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyPrice(results.finalSalePriceBatch)}
                      className="p-2 border border-emerald-500/40 text-emerald-400 hover:text-white rounded-xl hover:bg-emerald-950/80 transition cursor-pointer"
                      title="Copiar precio total del lote"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Financial Multi Margin Indicators */}
            <div className="pt-2">
              <span className="block text-[9.5px] text-neutral-450 font-bold uppercase tracking-wider mb-2.5">
                Métricas Financieras Básicas Relacionadas
              </span>

              <div className="grid grid-cols-2 gap-4 text-[10px]">
                <div className="p-3 bg-neutral-950 rounded-2xl border border-neutral-850 relative">
                  <span className="block text-neutral-400 text-[9px] font-bold uppercase tracking-wide">
                    Rentabilidad de Costo (Markup)
                  </span>
                  <strong className="block text-sm font-mono mt-1 font-bold text-indigo-400">
                    {results.markupPercent.toFixed(1)}%
                  </strong>
                  <p className="text-[9px] text-neutral-500 font-light mt-1">Porcentaje de ganancia sobre el costo inicial comprado.</p>
                  <span className="absolute top-2.5 right-2 px-1 text-[8px] font-mono text-neutral-600">Cost-Based</span>
                </div>

                <div className="p-3 bg-neutral-950 rounded-2xl border border-neutral-850 relative">
                  <span className="block text-neutral-400 text-[9px] font-bold uppercase tracking-wide">
                    Margen Comercial Bruto
                  </span>
                  <strong className="block text-sm font-mono mt-1 font-bold text-pink-400">
                    {results.marginPercent.toFixed(1)}%
                  </strong>
                  <p className="text-[9px] text-neutral-500 font-light mt-1">Qué parte del precio final cobrado es tu ganancia neta.</p>
                  <span className="absolute top-2.5 right-2 px-1 text-[8px] font-mono text-neutral-600">Price-Based</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive manual entries block */}
          <div className="bg-neutral-950 p-5 rounded-3xl border border-neutral-850 space-y-4">
            <div className="flex items-center space-x-2 text-rose-455">
              <Tag className="h-4 w-4 text-rose-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400">
                Registrar Fila Manual en Tabla de Precios
              </h3>
            </div>
            
            <p className="text-[10px] text-neutral-500 font-light leading-normal">
              Utiliza esta sección para completar la ficha que ingresarás en tu catálogo permanente de ventas.
            </p>

            <form onSubmit={handleAddManualItem} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-5 space-y-1">
                <label className="block text-[9.5px] text-neutral-400 uppercase tracking-widest font-bold">
                  Descripción del Item
                </label>
                <input
                  type="text"
                  required
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  placeholder="Ej. Termo Personalizado Rae"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white text-xs focus:outline-none focus:border-rose-400 transition"
                />
              </div>

              <div className="md:col-span-3 space-y-1">
                <label className="block text-[9.5px] text-neutral-400 uppercase tracking-widest font-bold">
                  Precio Final (RD$)
                </label>
                <input
                  type="number"
                  required
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  placeholder="Ej. 1200"
                  min="0"
                  step="any"
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white text-xs focus:outline-none focus:border-rose-400 transition font-mono"
                />
              </div>

              <div className="md:col-span-4 space-y-1">
                <label className="block text-[9.5px] text-neutral-400 uppercase tracking-widest font-bold">
                  Extra / Variaciones
                </label>
                <input
                  type="text"
                  value={extraInput}
                  onChange={(e) => setExtraInput(e.target.value)}
                  placeholder="Ej. Copas, cintas rojas, etc."
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white text-xs focus:outline-none focus:border-rose-400 transition"
                />
              </div>

              <div className="md:col-span-12 pt-1 flex justify-end">
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-neutral-900 hover:bg-neutral-850 text-white border border-neutral-700 px-5 py-2.5 rounded-xl font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer text-xs"
                >
                  <Plus className="h-4 w-4" />
                  <span>Guardar en Mi Tabla de Ventas</span>
                </button>
              </div>
            </form>
          </div>

        </section>

      </div>

      {/* LOWER ROW: SALES CATALOGUE DATABASE TABLE */}
      <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-850 space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-serif text-white font-medium">Tabla de Ventas Corporativa</h3>
            <p className="text-[10px] text-neutral-500 font-light">
              Catálogo de consulta rápida para el grabador o facturador de la sucursal. Consulta los precios estándar 
              consolidados para evitar desvíos al facturar.
            </p>
          </div>

          <div className="flex items-center space-x-2 self-start sm:self-auto shrink-0">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 border border-neutral-800 hover:border-neutral-700 rounded-xl bg-neutral-950 text-neutral-300 hover:text-white transition flex items-center space-x-1.5 text-xs font-semibold cursor-pointer"
              title="Descargar listado completo en Excel/CSV"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
              <span>Exportar CSV</span>
            </button>
          </div>
        </div>

        {/* Filters bar */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔎 Buscar descripción o extras en la tabla de ventas..."
            className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-rose-450 transition"
          />
        </div>

        {/* Sales Table Element */}
        <div className="overflow-x-auto rounded-2xl border border-neutral-850 bg-neutral-950/20">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-900 text-[10px] text-neutral-400 uppercase tracking-widest border-b border-neutral-800">
                <th className="py-3 px-4 font-bold">Descripción del Artículo de Venta</th>
                <th className="py-3 px-4 font-bold text-right">Precio de Venta Sugerido</th>
                <th className="py-3 px-4 font-bold">Extras / Notas / Variantes</th>
                <th className="py-3 px-4 font-bold text-center w-24">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 px-4 text-center text-neutral-500 font-light">
                    {searchQuery ? 'Ningún artículo coincide con tu búsqueda selectiva.' : 'No hay ítems registrados. Utiliza el calculador de arriba o el formulario para registrar tus primeros precios.'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-900/50 transition">
                    <td className="py-3 px-4 font-medium text-white max-w-sm truncate" title={item.description}>
                      {item.description}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                      RD$ {item.price.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-neutral-400 max-w-xs truncate" title={item.extra}>
                      {item.extra}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyPrice(item.price)}
                          className="p-1 px-1.5 border border-neutral-800 text-neutral-400 hover:text-white rounded-lg transition hover:bg-neutral-900"
                          title="Copiar precio"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id, item.description)}
                          className="p-1 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition border border-transparent hover:border-rose-500/20"
                          title="Eliminar ítem"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Helpful Tip */}
        <div className="flex items-start space-x-2 p-3.5 rounded-2xl bg-indigo-500/5 border border-indigo-500/15 text-[10px] text-neutral-400 leading-normal">
          <Info className="h-4 w-4 shrink-0 text-indigo-400 mt-0.5" />
          <div>
            <span className="font-semibold text-white block">Anotaciones de Prorrateo:</span>
            Para calcular el precio ideal de un combo o paquete, suma en "Precio de Compra" el coste de todas las piezas y en "Precio de Materiales" los servicios de embalaje e impresión unificados. El ITBIS se calcula en base al neto gravado.
          </div>
        </div>

      </div>

    </div>
  );
}
