import { useMemo, useState } from 'react';
import { 
  DollarSign, TrendingUp, TrendingDown, ShieldAlert, AlertCircle, ShoppingBag, 
  ArrowUpRight, ArrowDownRight, RefreshCw, Calendar, Tag
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { BusinessVault, Product, Invoice, VaultExpense, BankEvent } from '../lib/vaultStore';

interface VaultDashboardProps {
  vault: BusinessVault;
  onQuickStockRestock?: (prodId: string) => void;
  onClearAllFinances?: () => void;
}

export default function VaultDashboard({ vault, onQuickStockRestock, onClearAllFinances }: VaultDashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  // Extraction of available months
  const availableMonths = useMemo(() => {
    const dates = new Set<string>();
    const invoices = vault.invoices || [];
    const expenses = vault.expenses || [];
    
    invoices.forEach(i => dates.add(i.date.substring(0, 7)));
    expenses.forEach(e => dates.add(e.date.substring(0, 7)));
    
    return Array.from(dates).sort().reverse();
  }, [vault]);

  // Default selectedMonth to the most recent month if available on mount
  useState(() => {
    if (availableMonths.length > 0) {
      setSelectedMonth(availableMonths[0]);
    }
  });

  // Filter vault calculations by month
  const filteredData = useMemo(() => {
    const invoices = vault.invoices || [];
    const expenses = vault.expenses || [];
    
    if (selectedMonth === 'all') {
      return { invoices, expenses };
    }
    
    const filterYearMonth = selectedMonth; // "YYYY-MM"
    return {
      invoices: invoices.filter(inv => inv.date.startsWith(filterYearMonth)),
      expenses: expenses.filter(exp => exp.date.startsWith(filterYearMonth))
    };
  }, [vault, selectedMonth]);

  // Financial KPIs
  const totalInvoiced = useMemo(() => {
    return filteredData.invoices.reduce((sum, inv) => sum + inv.total, 0);
  }, [filteredData]);

  const totalCostOfSales = useMemo(() => {
    // Estimating based on sold products' product costs
    let cost = 0;
    filteredData.invoices.forEach(inv => {
      inv.items.forEach(item => {
        const catalogItem = vault.inventory.find(i => i.id === item.id);
        if (catalogItem) {
          cost += catalogItem.cost * item.quantity;
        } else {
          cost += (item.price * 0.45) * item.quantity; // Guess 45% standard cost margin if not found
        }
      });
    });
    return cost;
  }, [filteredData, vault]);

  const totalExpenses = useMemo(() => {
    return filteredData.expenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filteredData]);

  // ITBIS Dominican (18%) & Propina Legal (10%) accumulated
  const accumulatedTax = useMemo(() => {
    const itbis = filteredData.invoices.reduce((sum, inv) => sum + inv.itbis, 0);
    const propina = filteredData.invoices.reduce((sum, inv) => sum + inv.propina, 0);
    return { itbis, propina, total: itbis + propina };
  }, [filteredData]);

  const netGainLoss = useMemo(() => {
    const subtotalRevenues = filteredData.invoices.reduce((sum, inv) => sum + inv.subtotal, 0);
    // Net is Revenues (excluding taxes collected on behalf of DGII) minus Sales Cost minus Operating Expenses
    return subtotalRevenues - totalCostOfSales - totalExpenses;
  }, [filteredData, totalCostOfSales, totalExpenses]);

  const inventoryValuation = useMemo(() => {
    return vault.inventory.reduce((sum, p) => sum + (p.cost * p.stock), 0);
  }, [vault.inventory]);

  // Low stock products alert
  const lowStockProducts = useMemo(() => {
    return vault.inventory.filter(p => p.stock < 5);
  }, [vault.inventory]);

  // Chart data 1: Revenues vs Operating Expenses Monthly (Last 6 months)
  const financialMonthlyData = useMemo(() => {
    const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
    const currentYear = new Date().getFullYear();
    
    // Last 6 months list
    const monthLabels = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      return {
        label: d.toLocaleString('es-DO', { month: 'short' }),
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      };
    }).reverse();

    return monthLabels.map(m => {
      const salesInMonth = (vault.invoices || [])
        .filter(inv => inv.date.startsWith(m.key))
        .reduce((sum, inv) => sum + inv.total, 0);

      const expInMonth = (vault.expenses || [])
        .filter(exp => exp.date.startsWith(m.key))
        .reduce((sum, exp) => sum + exp.amount, 0);

      return {
        mes: m.label,
        Ventas: salesInMonth,
        Gastos: expInMonth
      };
    });
  }, [vault]);

  // Chart data 2: Expense categories breakdown
  const expenseCategoryCharts = useMemo(() => {
    const categories: Record<string, number> = {};
    filteredData.expenses.forEach(e => {
      categories[e.category] = (categories[e.category] || 0) + e.amount;
    });

    const colors = ['#f27277', '#fcdbd8', '#ec4899', '#f59e0b', '#3b82f6', '#10b981', '#6366f1'];
    return Object.entries(categories).map(([name, val], index) => ({
      name,
      value: val,
      color: colors[index % colors.length]
    }));
  }, [filteredData]);

  return (
    <div className="space-y-6 animate-fade-in text-neutral-100">
      
      {/* Selector de Mes */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-950 p-4 rounded-2xl border border-neutral-850">
        <div>
          <span className="block text-xs text-neutral-450 uppercase tracking-widest font-semibold">Resumen Estadístico</span>
          <h2 className="text-xl font-serif font-light text-white mt-1">Análisis Financiero de {vault.name}</h2>
        </div>
        <div className="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
          <Calendar className="h-4 w-4 text-rose-450" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-white focus:outline-none appearance-none cursor-pointer pr-10 pl-3 min-w-[160px]"
          >
            <option value="all">Ver Datos Históricos (Todo)</option>
            {availableMonths.map(m => {
              const [year, month] = m.split('-');
              const label = new Date(parseInt(year), parseInt(month) - 1).toLocaleString('es', { month: 'long', year: 'numeric' });
              return <option key={m} value={m}>{label}</option>;
            })}
          </select>
          {onClearAllFinances && (
            <button
              onClick={onClearAllFinances}
              className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
            >
              <span>Borrar Todo</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI METRIC TILES GRID */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        {/* KPI: Ventas Totales */}
        <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-850 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Ventas / Cobrado</span>
            <div className="p-1 rounded-lg bg-rose-500/10 text-rose-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="block text-lg font-bold font-mono tracking-tight text-white">
              RD$ {totalInvoiced.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-neutral-500 mt-1 block">Acumulado del período</span>
          </div>
        </div>

        {/* KPI: Costo estimado de ventas */}
        <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-850 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Costo Materia Prima</span>
            <div className="p-1 rounded-lg bg-orange-500/10 text-orange-400">
              <Tag className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="block text-lg font-bold font-mono tracking-tight text-white">
              RD$ {totalCostOfSales.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-orange-400/80 mt-1 block">Costos de ventas (COGS)</span>
          </div>
        </div>

        {/* KPI: Gastos Operativos */}
        <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-850 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Gastos Operativos</span>
            <div className="p-1 rounded-lg bg-red-500/10 text-red-400">
              <TrendingDown className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="block text-lg font-bold font-mono tracking-tight text-white">
              RD$ {totalExpenses.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-neutral-500 mt-1 block">Gastos operativos indirectos</span>
          </div>
        </div>

        {/* KPI: Ganancia Neta */}
        <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-850 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Ganancia Neta</span>
            <div className={`p-1 rounded-lg ${netGainLoss >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className={`block text-lg font-bold font-mono tracking-tight ${netGainLoss >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              RD$ {netGainLoss.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-neutral-500 mt-1 block">Ingreso neto real</span>
          </div>
        </div>

        {/* KPI: Valor de Inventario */}
        <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-850 col-span-2 md:col-span-1 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Valor Inventario</span>
            <div className="p-1 rounded-lg bg-blue-500/10 text-blue-400">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="block text-lg font-bold font-mono tracking-tight text-white">
              RD$ {inventoryValuation.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-neutral-500 mt-1 block">Stock total a valor de costo</span>
          </div>
        </div>
      </div>

      {/* RECHARTS FINANCIAL GRAPHS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Graph 1: Comparativa Mensual de Ingresos y Gastos */}
        <div className="bg-neutral-950 p-5 rounded-3xl border border-neutral-850 md:col-span-2 flex flex-col justify-between min-h-[300px]">
          <div className="mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Comparativa Mensual de Rendimiento</h3>
            <span className="text-[10px] text-neutral-550 block mt-0.5">Ventas brutas vs. Egresos operativos consolidados (últimos 6 meses)</span>
          </div>

          <div className="h-60 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financialMonthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="mes" stroke="#737373" />
                <YAxis stroke="#737373" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '12px' }}
                  labelStyle={{ color: '#fff', fontWeight: 'bold' }} 
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar dataKey="Ventas" fill="#f27277" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Gastos" fill="#737373" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graph 2: Gasto por Categoría (Pie Chart) */}
        <div className="bg-neutral-950 p-5 rounded-3xl border border-neutral-850 flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Distribución de Gastos</h3>
            <span className="text-[10px] text-neutral-550 block mt-0.5">Egreso segregado por categoría del libro diario</span>
          </div>

          {expenseCategoryCharts.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 text-center text-neutral-550 flex-1">
              <AlertCircle className="h-8 w-8 text-neutral-700 mb-2" />
              <span className="text-xs">No hay gastos en este período</span>
            </div>
          ) : (
            <>
              <div className="h-44 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseCategoryCharts}
                      cx="55%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {expenseCategoryCharts.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Custom Legend Section */}
              <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                {expenseCategoryCharts.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[10px]">
                    <div className="flex items-center space-x-1.5">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-neutral-300 font-light truncate max-w-[120px]">{item.name}</span>
                    </div>
                    <span className="font-mono text-neutral-400 font-semibold">
                      RD$ {item.value.toLocaleString('es-DO')}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

      </div>

      {/* NOTIFICATIVE SECTION: Alertas Impositivas y Alerta de Stock */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Impuestos dominicanos acumulados */}
        <div className="bg-neutral-950 p-5 rounded-3xl border border-neutral-850 text-xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-1 flex items-center space-x-1.5">
              <span>Impuestos Acumulados DGII</span>
            </h3>
            <p className="text-[10px] text-neutral-500 font-light leading-relaxed">
              Consolidado provisional de gravámenes dominicanos retenidos sobre facturas para liquidación fiscal mensual.
            </p>
          </div>

          <div className="my-5 space-y-2.5">
            <div className="flex justify-between border-b border-neutral-900 pb-2">
              <span className="text-neutral-400 font-light">ITBIS Retenido (18%)</span>
              <span className="font-mono font-bold text-white">RD$ {accumulatedTax.itbis.toLocaleString('es-DO', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between border-b border-neutral-900 pb-2">
              <span className="text-neutral-400 font-light">Propina Legal (10%)</span>
              <span className="font-mono font-bold text-white">RD$ {accumulatedTax.propina.toLocaleString('es-DO', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="font-bold text-neutral-300">Total Provisiones Fiscales</span>
              <span className="font-mono font-bold text-rose-450 border-b border-rose-400 border-double">
                RD$ {accumulatedTax.total.toLocaleString('es-DO', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <p className="text-[9px] text-neutral-500 text-center italic font-light">
            * El software calcula automáticamente el ITBIS 18% para cumplimiento normativo.
          </p>
        </div>

        {/* Alerta de Stock Crítico */}
        <div className="bg-neutral-950 p-5 rounded-3xl border border-neutral-850 md:col-span-2 text-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center space-x-1.5">
                <ShieldAlert className="h-4 w-4 text-rose-500" />
                <span>Monitoreo de Stock Crítico (Menos de 5 unidades)</span>
              </h3>
              <span className="bg-rose-500/10 text-rose-400 font-mono px-2 py-0.5 rounded-full text-[10px] font-bold">
                {lowStockProducts.length} Alertas
              </span>
            </div>
            <p className="text-[10px] text-neutral-500 font-light">
              Productos que necesitan reabastecimiento urgente de grabado o importación para evitar paralizar el despacho.
            </p>
          </div>

          <div className="my-4 max-h-[125px] overflow-y-auto space-y-2 pr-1 scrollbar">
            {lowStockProducts.length === 0 ? (
              <div className="text-center py-6 text-neutral-500 font-light italic">
                ✓ ¡Estupendo! Todos los productos de tu inventario tienen stock seguro.
              </div>
            ) : (
              lowStockProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between p-2 rounded-xl bg-neutral-900/60 border border-neutral-850/80 hover:bg-neutral-900 transition-all">
                  <div className="flex items-center space-x-2.5">
                    <span className="h-7 w-7 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center justify-center font-mono text-[10px] font-bold text-neutral-400 uppercase">
                      {p.sku.substring(0,2)}
                    </span>
                    <div>
                      <span className="block font-semibold text-neutral-200">{p.name}</span>
                      <span className="block text-[9px] font-mono text-neutral-500 uppercase mt-0.5">SKU: {p.sku} • Categoría: {p.category}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <span className="block text-[10px] font-mono font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full">
                        {p.stock} UNIDADES
                      </span>
                    </div>
                    {onQuickStockRestock && (
                      <button 
                        onClick={() => onQuickStockRestock(p.id)}
                        className="text-[10px] bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        + Reapuntalar
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <span className="text-[9px] text-neutral-500 block font-light shrink-0">
            * El stock disminuye de forma automática e inmediata con cada factura emitida y pagada en el POS.
          </span>
        </div>

      </div>

    </div>
  );
}
