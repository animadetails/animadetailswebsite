import { useState, useMemo, useEffect, FormEvent } from 'react';
import { 
  Plus, Trash2, Calendar, Filter, FileText, Search, Printer, 
  TrendingDown, RotateCcw, Sparkles, AlertCircle, TrendingUp, BarChart, ArrowRightLeft
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { BusinessVault, VaultExpense } from '../lib/vaultStore';

interface VaultExpensesProps {
  vault: BusinessVault;
  onAddExpense: (expense: VaultExpense) => void;
  onUpdateExpenses: (expenses: VaultExpense[]) => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function VaultExpenses({ vault, onAddExpense, onUpdateExpenses, onShowToast }: VaultExpensesProps) {
  // Filters state
  const [filterSearch, setFilterSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterMonth, setFilterMonth] = useState('all');
  const [selectedLedgerMonth, setSelectedLedgerMonth] = useState('');

  // Comparison state
  const [isComparing, setIsComparing] = useState(false);
  const [compareMonthA, setCompareMonthA] = useState('');
  const [compareMonthB, setCompareMonthB] = useState('');

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    name: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Materiales'
  });

  // Extraction of available months
  const availableLedgerMonths = useMemo(() => {
    const months = new Set<string>();
    (vault.invoices || []).forEach(i => months.add(i.date.substring(0, 7)));
    (vault.expenses || []).forEach(e => months.add(e.date.substring(0, 7)));
    return Array.from(months).sort().reverse();
  }, [vault]);

  // Set defaults for months
  useEffect(() => {
    if (availableLedgerMonths.length > 0) {
      if (filterMonth === 'all') {
        setFilterMonth(availableLedgerMonths[0]);
      }
      if (!compareMonthA) setCompareMonthA(availableLedgerMonths[0]);
      if (!compareMonthB) setCompareMonthB(availableLedgerMonths[1] || availableLedgerMonths[0]);
      if (!selectedLedgerMonth) setSelectedLedgerMonth(availableLedgerMonths[0]);
    }
  }, [availableLedgerMonths]);

  // Unique categories list helper
  const expenseCategories = useMemo(() => {
    const list = new Set<string>();
    (vault.expenses || []).forEach(e => {
      if (e.category) list.add(e.category);
    });
    // Add default popular once
    list.add('Materiales');
    list.add('Alquiler');
    list.add('Envío');
    list.add('Publicidad');
    list.add('Herramientas');
    list.add('Impuestos');
    list.add('Otros');
    return Array.from(list);
  }, [vault.expenses]);

  // Filtered list
  const filteredExpenses = useMemo(() => {
    return (vault.expenses || []).filter(e => {
      const matchSearch = e.name.toLowerCase().includes(filterSearch.toLowerCase()) || 
                          e.category.toLowerCase().includes(filterSearch.toLowerCase());
      const matchCat = filterCategory === 'all' || e.category === filterCategory;
      const matchMonth = filterMonth === 'all' || e.date.substring(0, 7) === filterMonth;
      return matchSearch && matchCat && matchMonth;
    });
  }, [vault.expenses, filterSearch, filterCategory, filterMonth]);

  // Handle Save
  const handleSaveExpense = (e: FormEvent) => {
    e.preventDefault();
    const { name, amount, date, category } = expenseForm;

    if (!name.trim()) {
      onShowToast('Especificar el detalle o nombre del gasto', 'error');
      return;
    }

    const amountVal = parseFloat(amount);
    if (isNaN(amountVal) || amountVal <= 0) {
      onShowToast('Especifica un importe de gasto válido', 'error');
      return;
    }

    const newExpense: VaultExpense = {
      id: `exp-${Date.now()}`,
      name: name.trim(),
      amount: amountVal,
      date,
      category
    };

    onAddExpense(newExpense);
    onShowToast('Gasto registrado exitosamente en el libro diario.');
    
    // Reset form
    setExpenseForm({
      name: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      category: 'Materiales'
    });
    setShowAddForm(false);
  };

  // Handle Delete
  const handleDeleteExpense = (id: string, name: string) => {
    if (!window.confirm(`¿Seguro que deseas anular y elminar el gasto por "${name}"?`)) return;
    const updated = (vault.expenses || []).filter(e => e.id !== id);
    onUpdateExpenses(updated);
    onShowToast(`El registro del gasto "${name}" ha sido eliminado.`);
  };

  // Pre-compute month-to-month comparison stats
  const comparisonData = useMemo(() => {
    if (!compareMonthA || !compareMonthB) return null;
    
    const expensesA = (vault.expenses || []).filter(e => e.date.startsWith(compareMonthA));
    const expensesB = (vault.expenses || []).filter(e => e.date.startsWith(compareMonthB));
    
    const totalA = expensesA.reduce((sum, e) => sum + e.amount, 0);
    const totalB = expensesB.reduce((sum, e) => sum + e.amount, 0);
    
    const categoriesMap: Record<string, { amountA: number; amountB: number }> = {};
    const allCats = new Set<string>();
    
    expensesA.forEach(e => allCats.add(e.category));
    expensesB.forEach(e => allCats.add(e.category));
    
    allCats.forEach(cat => {
      categoriesMap[cat] = { amountA: 0, amountB: 0 };
    });
    
    expensesA.forEach(e => {
      categoriesMap[e.category].amountA += e.amount;
    });
    expensesB.forEach(e => {
      categoriesMap[e.category].amountB += e.amount;
    });
    
    const breakdown = Object.entries(categoriesMap).map(([category, data]) => {
      const diff = data.amountA - data.amountB;
      const pctDiff = data.amountB === 0 ? (data.amountA > 0 ? 100 : 0) : (diff / data.amountB) * 100;
      return {
        category,
        amountA: data.amountA,
        amountB: data.amountB,
        diff,
        pctDiff
      };
    }).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff)); // Sort by largest change first
    
    const totalDiff = totalA - totalB;
    const totalPctDiff = totalB === 0 ? (totalA > 0 ? 100 : 0) : (totalDiff / totalB) * 100;
    
    return {
      totalA,
      totalB,
      totalDiff,
      totalPctDiff,
      breakdown
    };
  }, [vault.expenses, compareMonthA, compareMonthB]);


  // ---------------- jspdf MONTHLY CONSOLIDATED LEDGER REPORT ----------------
  const generateMonthlyLedgerPDF = () => {
    if (!selectedLedgerMonth) {
      onShowToast('Selecciona el mes contable de liquidación para exportar', 'error');
      return;
    }

    const filterYearMonth = selectedLedgerMonth;
    const [yearStr, monthStr] = filterYearMonth.split('-');
    const displayMonthName = new Date(parseInt(yearStr), parseInt(monthStr) - 1).toLocaleString('es', { month: 'long', year: 'numeric' }).toUpperCase();

    // Data filtering for target period
    const inMonthInvoices = (vault.invoices || []).filter(i => i.date.startsWith(filterYearMonth));
    const inMonthExpenses = (vault.expenses || []).filter(e => e.date.startsWith(filterYearMonth));

    // Ledger accounting Math
    const subtotalIncomes = inMonthInvoices.reduce((sum, i) => sum + i.subtotal, 0);
    const taxesITBIS = inMonthInvoices.reduce((sum, i) => sum + i.itbis, 0);
    const taxesPropina = inMonthInvoices.reduce((sum, i) => sum + i.propina, 0);
    const totalInflows = subtotalIncomes + taxesITBIS + taxesPropina;
    const totalOutflows = inMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const netGainRatio = totalInflows - totalOutflows;

    // Initialization of PDF Doc
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const primaryColor = [225, 29, 72]; // Luxury pink RGB

    // Light background
    doc.setFillColor(252, 252, 252);
    doc.rect(0, 0, 210, 297, 'F');

    // Corporate top header
    doc.setFillColor(23, 23, 23);
    doc.rect(0, 0, 210, 32, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(255, 255, 255);
    doc.text(vault.name.toUpperCase(), 15, 14);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(150, 150, 150);
    doc.text(`REPORTE DE CONSOLIDADO MENSUAL • SISTEMA DE GESTIÓN GASTOS & VENTAS`, 15, 20);
    doc.text(`EMITIDO ELECTRÓNICAMENTE EN SANTO DOMINGO, RD`, 15, 25);

    // Filtered Month Box right aligned inside header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.roundedRect(140, 8, 55, 16, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('PERÍODO FISCAL:', 144, 13);
    doc.setFontSize(10.5);
    doc.text(displayMonthName, 144, 20);

    // Executive summary cards block
    let startY = 42;
    doc.setDrawColor(229, 229, 229);
    doc.setLineWidth(0.3);

    // Card 1: Ingresos
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(15, startY, 56, 22, 2, 2, 'F');
    doc.setTextColor(115, 115, 115);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('A: INGRESOS COBRADOS (A+ITBIS)', 19, startY + 6);
    doc.setFontSize(10.5);
    doc.setTextColor(23, 23, 23);
    doc.text(`RD$ ${totalInflows.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`, 19, startY + 14);

    // Card 2: Egresos
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(77, startY, 56, 22, 2, 2, 'F');
    doc.setTextColor(115, 115, 115);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('B: EGRESOS OPERATIVOS (COSTOS)', 81, startY + 6);
    doc.setFontSize(10.5);
    doc.setTextColor(225, 29, 72);
    doc.text(`RD$ ${totalOutflows.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`, 81, startY + 14);

    // Card 3: Ganancia Neta
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(139, startY, 56, 22, 2, 2, 'F');
    doc.setTextColor(115, 115, 115);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('GANANCIA EXTRAÍDA (A - B)', 143, startY + 6);
    doc.setFontSize(10.5);
    doc.setTextColor(16, 185, 129); // emerald color if positive
    doc.text(`RD$ ${netGainRatio.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`, 143, startY + 14);

    // Detailed lists breakdown
    let tableY = startY + 34;

    // SECTION 1: INFLOW ENTRIES
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(38, 38, 38);
    doc.text('1. CUADRO DE OPERACIONES DE INGRESO (FACTURACIÓN EMITIDA)', 15, tableY);

    // Table head
    doc.setFillColor(230, 230, 230);
    doc.rect(15, tableY + 3, 180, 6, 'F');
    doc.setFontSize(7.5);
    doc.setTextColor(64, 64, 64);
    doc.text('FECHA', 18, tableY + 7);
    doc.text('DOCUMENTO', 38, tableY + 7);
    doc.text('CLIENTE ADQUIRIENTE', 68, tableY + 7);
    doc.text('MÉTODO', 132, tableY + 7);
    doc.text('TOTAL RD$', 168, tableY + 7);

    // Items loop (revenues)
    let inY = tableY + 9;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(38, 38, 38);

    if (inMonthInvoices.length === 0) {
      doc.text('Sin registros de ingresos operados para este mes contable.', 18, inY + 5);
      inY += 10;
    } else {
      inMonthInvoices.forEach(inv => {
        doc.text(inv.date, 18, inY + 5);
        doc.text(inv.invoiceNumber, 38, inY + 5);
        doc.text(inv.customerName.substring(0, 30), 68, inY + 5);
        doc.text(inv.paymentMethod, 132, inY + 5);
        doc.text(`RD$ ${inv.total.toLocaleString('es-DO')}`, 168, inY + 5);
        inY += 8;
      });
    }

    // SECTION 2: OUTFLOW ENTRIES
    let expY = inY + 8;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(38, 38, 38);
    doc.text('2. CUADRO DE EGRESOS DIRECCIONADOS (LIBRO DE OPERACIÓN)', 15, expY);

    // Table head
    doc.setFillColor(230, 230, 230);
    doc.rect(15, expY + 3, 180, 6, 'F');
    doc.setFontSize(7.5);
    doc.setTextColor(64, 64, 64);
    doc.text('FECHA', 18, expY + 7);
    doc.text('CATEGORÍA', 38, expY + 7);
    doc.text('DETALLE DEL GASTO REALIZADO', 68, expY + 7);
    doc.text('MONTO REGISTRADO RD$', 160, expY + 7);

    // Items loop (expenses)
    let outY = expY + 9;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(38, 38, 38);

    if (inMonthExpenses.length === 0) {
      doc.text('Sin registros de costos ni gastos registrados para este mes contable.', 18, outY + 5);
      outY += 10;
    } else {
      inMonthExpenses.forEach(exp => {
        doc.text(exp.date, 18, outY + 5);
        doc.text(exp.category, 38, outY + 5);
        doc.text(exp.name.substring(0, 48), 68, outY + 5);
        doc.text(`RD$ ${exp.amount.toLocaleString('es-DO')}`, 160, outY + 5);
        outY += 8;
      });
    }

    // Signatures blocks / Auditor controls
    let auditY = outY + 12;
    doc.setDrawColor(229, 229, 229);
    doc.line(15, auditY, 195, auditY);

    auditY += 8;
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text(`Declaración: Documento contable de uso interno mercantil para la firma ${vault.name}.`, 15, auditY);
    doc.text(`Cifras compiladas provisionalmente el ${new Date().toLocaleDateString('es-DO')}.`, 15, auditY + 3.5);

    doc.save(`LIBRO_DIARIO_${vault.id}_${selectedLedgerMonth}.pdf`);
    onShowToast(`Consolidado de ${displayMonthName} de Libro Diario descargado exitosamente`);
  };

  return (
    <div className="space-y-6 text-neutral-100 animate-fade-in relative z-10 pb-12">
      
      {/* Title & Consolidation controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-950 p-5 rounded-3xl border border-neutral-850">
        <div>
          <span className="block text-xs font-bold text-rose-450 uppercase tracking-widest">Contabilidad de Operaciones</span>
          <h2 className="text-xl font-serif text-white font-light mt-1">Libro Diario & Gestor de Gastos Operativos</h2>
          <p className="text-[10.5px] text-neutral-400 font-light mt-1 max-w-xl">
            Control de costos fijos, variables e insumos de personalización. 
            Consolida y compara tus gastos vs. entradas para exportar el Libro Diario oficial.
          </p>
        </div>
        <div className="flex shrink-0 items-center space-x-2.5 w-full sm:w-auto">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition duration-150 shadow-lg shadow-rose-955/20 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Registrar Gasto</span>
          </button>
        </div>
      </div>

      {/* RENDER ADD GASTO FORM */}
      {showAddForm && (
        <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-850 space-y-4 animate-fade-in">
          <h3 className="text-sm font-bold uppercase tracking-wider text-rose-450">Registrar Nuevo Gasto Operativo</h3>

          <form onSubmit={handleSaveExpense} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            {/* Campo 1: Nombre */}
            <div className="col-span-1 md:col-span-2">
              <label className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">Detalle / Concepto del Gasto</label>
              <input
                type="text"
                value={expenseForm.name}
                onChange={(e) => setExpenseForm({...expenseForm, name: e.target.value})}
                placeholder="Ej. Suministros aceros para grabado e insumos"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Campo 2: Monto */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">Importe Registrado (RD$)</label>
              <input
                type="number"
                step="0.01"
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({...expenseForm, amount: e.target.value})}
                placeholder="Ej. 12000"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white font-mono focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Campo 3: Fecha */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">Fecha Gasto</label>
              <input
                type="date"
                value={expenseForm.date}
                onChange={(e) => setExpenseForm({...expenseForm, date: e.target.value})}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white font-mono focus:outline-none focus:border-rose-500 cursor-pointer"
              />
            </div>

            {/* Campo 4: Categoría */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-450 uppercase tracking-widest mb-1.5">Categoría Contable</label>
              <select
                value={expenseForm.category}
                onChange={(e) => setExpenseForm({...expenseForm, category: e.target.value})}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white focus:outline-none focus:border-rose-500 cursor-pointer appearance-none"
              >
                <option value="Materiales">Materiales e Insumos</option>
                <option value="Alquiler">Alquiler / Servicios</option>
                <option value="Envío">Envío y Despacho Logístico</option>
                <option value="Publicidad">Publicidad Ads e Imprenta</option>
                <option value="Herramientas">Herramientas e Instrumentación</option>
                <option value="Impuestos">Impuestos / Contribuciones</option>
                <option value="Gastos Fijos">Gastos Fijos / Nóminas</option>
                <option value="Otros">Otros no especificados</option>
              </select>
            </div>

            {/* Acciones del formulario */}
            <div className="col-span-1 md:col-span-3 pt-2.5 flex items-center justify-end space-x-2.5">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="border border-neutral-800 hover:border-neutral-700 bg-neutral-900 px-4 py-2.5 rounded-xl text-neutral-350 hover:text-white font-bold transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveExpense}
                className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-xl font-bold transition cursor-pointer animate-pulse"
              >
                Guardar transacciones
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MONTHLY CONSOLIDATED PDF LEDGER SECTION */}
      <div className="bg-neutral-955 p-5 rounded-3xl border border-neutral-850 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start space-x-3 text-xs">
          <span className="p-2 rounded bg-rose-500/10 text-rose-400 shrink-0 mt-0.5">
            <FileText className="h-4.5 w-4.5" />
          </span>
          <div>
            <h4 className="font-bold text-neutral-200">Generador de Reporte Consolidado (Libro Diario)</h4>
            <p className="text-[10px] text-neutral-400 font-light mt-0.5 leading-relaxed max-w-xl">
              Crea un informe contable de auditoría financiera. Junta los ingresos facturados vs expenses del mes 
              en un reporte de doble columna consolidada compatible con informes corporativos dominicanos.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5 w-full md:w-auto self-stretch md:self-auto shrink-0">
          <select
            value={selectedLedgerMonth}
            onChange={(e) => setSelectedLedgerMonth(e.target.value)}
            className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-xs text-white focus:outline-none appearance-none cursor-pointer pr-8 pl-3 w-full md:w-[170px]"
          >
            <option value="">Selecciona Mes Contable</option>
            {availableLedgerMonths.map(m => {
              const [year, month] = m.split('-');
              const label = new Date(parseInt(year), parseInt(month) - 1).toLocaleString('es', { month: 'long', year: 'numeric' });
              return <option key={m} value={m}>{label}</option>;
            })}
          </select>
          <button
            onClick={generateMonthlyLedgerPDF}
            disabled={!selectedLedgerMonth}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-neutral-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold font-mono tracking-wider transition uppercase cursor-pointer flex items-center justify-center space-x-1 ml-auto shrink-0 text-center"
          >
            <Printer className="h-4 w-4" />
            <span>Exportar Libro</span>
          </button>
        </div>
      </div>

      {/* SEARCH, CATEGORIES, MONTH FILTERS & COMPARATOR */}
      <div className="bg-neutral-950 p-5 rounded-3xl border border-neutral-850 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              placeholder="Buscar por concepto o categoría..."
              className="w-full rounded-2xl border border-neutral-800 bg-neutral-900 pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-rose-400 font-light"
            />
          </div>

          {/* Categories */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full rounded-2xl border border-neutral-800 bg-neutral-900 pl-9 pr-8 py-2.5 text-xs text-white focus:outline-none appearance-none cursor-pointer text-left font-light"
            >
              <option value="all">Ver todas las categorías</option>
              {expenseCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Month selector specifically for table filtration */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="w-full rounded-2xl border border-neutral-800 bg-neutral-900 pl-9 pr-8 py-2.5 text-xs text-white focus:outline-none appearance-none cursor-pointer text-left font-light"
            >
              <option value="all">Ver Datos Históricos (Todo)</option>
              {availableLedgerMonths.map(m => {
                const [year, month] = m.split('-');
                const label = new Date(parseInt(year), parseInt(month) - 1).toLocaleString('es', { month: 'long', year: 'numeric' });
                return <option key={m} value={m}>{label}</option>;
              })}
            </select>
          </div>
        </div>

        {/* Comparison Toggle and Panel */}
        <div className="pt-2 border-t border-neutral-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-[10px] text-neutral-450 font-light max-w-lg">
            ¿Quieres realizar un análisis comparativo? Compara la estructura de gastos de dos períodos diferentes cara a cara.
          </p>
          <button
            onClick={() => setIsComparing(!isComparing)}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              isComparing 
                ? 'bg-rose-600/15 border border-rose-500/30 text-rose-450 hover:bg-rose-600/25' 
                : 'bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-850'
            }`}
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
            <span>{isComparing ? 'Cerrar Comparador' : 'Comparar entre Meses'}</span>
          </button>
        </div>

        {isComparing && comparisonData && (
          <div className="p-4 bg-neutral-900/50 rounded-2xl border border-rose-500/10 space-y-4 animate-fade-in text-neutral-100">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-neutral-850 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center space-x-1.5">
                <BarChart className="h-4 w-4" />
                <span>Panel de Comparación de Gastos</span>
              </span>
              <div className="flex items-center space-x-2 text-xs">
                {/* Selector Month A */}
                <select
                  value={compareMonthA}
                  onChange={(e) => setCompareMonthA(e.target.value)}
                  className="rounded-lg border border-neutral-800 bg-neutral-900 px-2.5 py-1.5 text-xs text-white focus:outline-none cursor-pointer"
                >
                  {availableLedgerMonths.map(m => {
                    const [year, month] = m.split('-');
                    const label = new Date(parseInt(year), parseInt(month) - 1).toLocaleString('es', { month: 'short', year: 'numeric' });
                    return <option key={m} value={m}>Mes A: {label}</option>;
                  })}
                </select>

                <span className="text-neutral-500">vs</span>

                {/* Selector Month B */}
                <select
                  value={compareMonthB}
                  onChange={(e) => setCompareMonthB(e.target.value)}
                  className="rounded-lg border border-neutral-800 bg-neutral-900 px-2.5 py-1.5 text-xs text-white focus:outline-none cursor-pointer"
                >
                  {availableLedgerMonths.map(m => {
                    const [year, month] = m.split('-');
                    const label = new Date(parseInt(year), parseInt(month) - 1).toLocaleString('es', { month: 'short', year: 'numeric' });
                    return <option key={m} value={m}>Mes B: {label}</option>;
                  })}
                </select>
              </div>
            </div>

            {/* KPI double totals block */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800">
                <span className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1">Gasto Total Período A</span>
                <span className="text-sm font-bold font-mono text-white">
                  RD$ {comparisonData.totalA.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800">
                <span className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1">Gasto Total Período B</span>
                <span className="text-sm font-bold font-mono text-white">
                  RD$ {comparisonData.totalB.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className={`p-3.5 rounded-xl border bg-neutral-950/60 ${comparisonData.totalDiff <= 0 ? 'border-emerald-500/20' : 'border-rose-500/20'}`}>
                <span className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1">Diferencia Neta (A - B)</span>
                <div className="flex items-baseline space-x-1.5">
                  <span className={`text-sm font-bold font-mono ${comparisonData.totalDiff <= 0 ? 'text-emerald-400' : 'text-rose-455'}`}>
                    {comparisonData.totalDiff > 0 ? '+' : ''}RD$ {comparisonData.totalDiff.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
                  </span>
                  <span className={`text-[10px] font-semibold font-mono ${comparisonData.totalDiff <= 0 ? 'text-emerald-450' : 'text-rose-400'}`}>
                    ({comparisonData.totalDiff > 0 ? '+' : ''}{comparisonData.totalPctDiff.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>

            {/* Side by side categories breakdown tables */}
            <div className="overflow-x-auto max-h-[220px] overflow-y-auto">
              <table className="w-full text-left text-[11px] font-light">
                <thead className="bg-neutral-955 border-b border-neutral-800 text-neutral-400 text-[9px] font-bold uppercase tracking-widest h-8">
                  <tr>
                    <th className="pl-4">Categoría</th>
                    <th>Gastos Período A</th>
                    <th>Gastos Período B</th>
                    <th className="pr-4 text-right">Diferencia Absoluta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-850/80 text-neutral-300">
                  {comparisonData.breakdown.map(b => (
                    <tr key={b.category} className="hover:bg-neutral-900/60 h-9 transition duration-150">
                      <td className="pl-4 font-bold text-white">{b.category}</td>
                      <td className="font-mono">RD$ {b.amountA.toLocaleString('es-DO')}</td>
                      <td className="font-mono">RD$ {b.amountB.toLocaleString('es-DO')}</td>
                      <td className={`pr-4 text-right font-mono font-bold ${b.diff <= 0 ? 'text-emerald-400' : 'text-rose-455'}`}>
                        {b.diff > 0 ? '+' : ''}RD$ {b.diff.toLocaleString('es-DO')} ({b.diff > 0 ? '+' : ''}{b.pctDiff.toFixed(1)}%)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* LIST TABLE LOG */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-3xl overflow-hidden">
        {filteredExpenses.length === 0 ? (
          <div className="text-center py-10 text-neutral-500 text-xs italic font-light">
            No se han registrado costos para los filtros seleccionados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-light">
              <thead className="bg-neutral-900 border-b border-neutral-850 text-neutral-400 text-[10px] font-bold uppercase tracking-widest h-10">
                <tr>
                  <th className="pl-6">Fecha Gasto</th>
                  <th>Categoría Contable</th>
                  <th>Concepto del Egreso</th>
                  <th>Importe (RD$)</th>
                  <th className="pr-6 text-right">Ejes de Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-850 text-neutral-300">
                {filteredExpenses.map(item => (
                  <tr key={item.id} className="hover:bg-neutral-900/35 h-12 transition duration-150">
                    <td className="pl-6 font-mono font-medium text-neutral-400">{item.date}</td>
                    <td>
                      <span className="bg-neutral-900 border border-neutral-800 text-[10px] px-2 py-0.5 rounded-lg text-neutral-400 font-semibold uppercase tracking-wider">
                        {item.category}
                      </span>
                    </td>
                    <td className="font-semibold text-white truncate max-w-[220px]">{item.name}</td>
                    <td className="font-mono text-rose-400 font-bold">RD$ {item.amount.toLocaleString('es-DO', { minimumFractionDigits: 2 })}</td>
                    <td className="pr-6 text-right">
                      <button
                        onClick={() => handleDeleteExpense(item.id, item.name)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 border border-neutral-800 hover:border-rose-900 text-neutral-400 hover:text-rose-500 transition cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
