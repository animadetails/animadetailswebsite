import { useState, useMemo, FormEvent } from 'react';
import { 
  ClipboardList, Plus, Trash2, Calendar, Filter, FileText, Search, 
  RotateCcw, Sparkles, AlertCircle, ShoppingBag, Clock, CheckCircle2, 
  HelpCircle, MessageSquare, ListFilter, Check, Edit
} from 'lucide-react';
import { BusinessVault, VaultOrder } from '../lib/vaultStore';

interface VaultOrdersProps {
  vault: BusinessVault;
  onUpdateOrders: (orders: VaultOrder[]) => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
}

// Helpers for date filtering
function getWeekNumber(dateStr: string): number {
  if (!dateStr) return 0;
  const date = new Date(dateStr + 'T00:00:00');
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

function getMonthName(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  return months[date.getMonth()];
}

function getYearOfDate(dateStr: string): number {
  if (!dateStr) return new Date().getFullYear();
  return new Date(dateStr + 'T00:00:00').getFullYear();
}

export default function VaultOrders({ vault, onUpdateOrders, onShowToast }: VaultOrdersProps) {
  // Filters State
  const [filterSearch, setFilterSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'week' | 'month' | 'yearWeek'>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  
  // Custom week/month specification defaults
  const currentWeekNum = useMemo(() => getWeekNumber(new Date().toISOString().split('T')[0]), []);
  const currentMonthIdx = useMemo(() => new Date().getMonth(), []);
  const currentYearNum = useMemo(() => new Date().getFullYear(), []);
  
  const monthsList = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const [filterWeekVal, setFilterWeekVal] = useState<number>(currentWeekNum);
  const [filterMonthVal, setFilterMonthVal] = useState<string>(monthsList[currentMonthIdx]);

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [orderForm, setOrderForm] = useState({
    customerName: '',
    itemName: '',
    quantity: '1',
    totalPrice: '',
    entryDate: new Date().toISOString().split('T')[0],
    deliveryDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0], // default 3 days from now
    status: 'No iniciado' as VaultOrder['status'],
    comments: ''
  });

  // Comments/Status quick editing state
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [editingComments, setEditingComments] = useState('');

  // Orders list fetch (ensures safety if not configured yet)
  const ordersList: VaultOrder[] = useMemo(() => {
    return vault.orders || [];
  }, [vault.orders]);

  // General Filter Calculations
  const filteredOrders = useMemo(() => {
    return ordersList.filter(order => {
      // Search Box (customer name or item name or comments)
      const matchSearch = 
        order.customerName.toLowerCase().includes(filterSearch.toLowerCase()) ||
        order.itemName.toLowerCase().includes(filterSearch.toLowerCase()) ||
        (order.comments || '').toLowerCase().includes(filterSearch.toLowerCase());

      // Status
      const matchStatus = selectedStatusFilter === 'all' || order.status === selectedStatusFilter;

      // Temporal criteria (week, month, year week)
      let matchTemporal = true;
      const orderYear = getYearOfDate(order.entryDate);
      const isCurrentYear = orderYear === currentYearNum;

      if (filterType === 'week') {
        // Match specific week in the current year
        const orderWeek = getWeekNumber(order.entryDate);
        matchTemporal = orderWeek === filterWeekVal && isCurrentYear;
      } else if (filterType === 'month') {
        // Match month
        const orderMonth = getMonthName(order.entryDate);
        matchTemporal = orderMonth.toLowerCase() === filterMonthVal.toLowerCase();
      } else if (filterType === 'yearWeek') {
        // Current week of the running year
        const orderWeek = getWeekNumber(order.entryDate);
        matchTemporal = orderWeek === currentWeekNum && isCurrentYear;
      }

      return matchSearch && matchStatus && matchTemporal;
    });
  }, [ordersList, filterSearch, filterType, selectedStatusFilter, filterWeekVal, filterMonthVal, currentWeekNum, currentYearNum]);

  // Stat Indicators
  const stats = useMemo(() => {
    const total = ordersList.length;
    const pending = ordersList.filter(o => o.status === 'No iniciado' || o.status === 'En proceso' || o.status === 'En pausa').length;
    const completed = ordersList.filter(o => o.status === 'Finalizado').length;
    const paid = ordersList.filter(o => o.status === 'Pago').length;
    const shipped = ordersList.filter(o => o.status === 'Enviado').length;
    
    return { total, pending, completed, paid, shipped };
  }, [ordersList]);

  // Create Order Handler
  const handleSaveOrder = (e: FormEvent) => {
    e.preventDefault();
    const { customerName, itemName, quantity, totalPrice, entryDate, deliveryDate, status, comments } = orderForm;

    if (!customerName.trim()) {
      onShowToast('Especifica el nombre del cliente del pedido', 'error');
      return;
    }
    if (!itemName.trim()) {
      onShowToast('Especifica el artículo o detalle del pedido', 'error');
      return;
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      onShowToast('Introduce una cantidad válida del artículo', 'error');
      return;
    }

    const newOrder: VaultOrder = {
      id: `ord-${Date.now()}`,
      customerName: customerName.trim(),
      itemName: itemName.trim(),
      quantity: qty,
      totalPrice: totalPrice ? parseFloat(totalPrice) : undefined,
      entryDate,
      deliveryDate,
      status,
      comments: comments.trim() || undefined
    };

    const updated = [newOrder, ...ordersList];
    onUpdateOrders(updated);
    
    // Reset Form
    setOrderForm({
      customerName: '',
      itemName: '',
      quantity: '1',
      totalPrice: '',
      entryDate: new Date().toISOString().split('T')[0],
      deliveryDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      status: 'No iniciado',
      comments: ''
    });
    
    setShowAddForm(false);
    onShowToast('✓ Pedido registrado con éxito en el sistema', 'success');
  };

  // Delete Order Handler
  const handleDeleteOrder = (id: string, customer: string) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar el pedido de "${customer}"?`)) {
      const updated = ordersList.filter(o => o.id !== id);
      onUpdateOrders(updated);
      onShowToast('✓ Pedido eliminado correctamente', 'success');
    }
  };

  // Change Status Handler
  const handleStatusChange = (id: string, newStatus: VaultOrder['status']) => {
    const updated = ordersList.map(o => {
      if (o.id === id) {
        return { ...o, status: newStatus };
      }
      return o;
    });
    onUpdateOrders(updated);
    onShowToast(`✓ Estado del pedido actualizado a: ${newStatus}`, 'success');
  };

  // Quick edit comments
  const handleSaveQuickComments = (id: string) => {
    const updated = ordersList.map(o => {
      if (o.id === id) {
        return { ...o, comments: editingComments.trim() || undefined };
      }
      return o;
    });
    onUpdateOrders(updated);
    setEditingOrderId(null);
    setEditingComments('');
    onShowToast('✓ Comentarios actualizados correctamente', 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 text-xs">
      
      {/* Intro section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="block text-[10px] uppercase font-bold text-rose-500 tracking-widest font-mono">Gestión Operativa del Negocio</span>
          <h2 className="text-xl font-serif text-white font-semibold mt-0.5">Manejador de Pedidos e Ingresos</h2>
          <p className="text-[11px] text-neutral-400 font-light mt-0.5">
            Registra, edita órdenes, controla plazos de entrega y monitorea estados de producción por fechas.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center justify-center space-x-1.5 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-xl font-bold transition shadow-lg shadow-rose-950/20 cursor-pointer text-xs"
        >
          <Plus className="h-4 w-4" />
          <span>Registrar Nuevo Pedido</span>
        </button>
      </div>

      {/* Overview stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850">
          <span className="block text-[9px] uppercase font-bold text-neutral-500 tracking-wider">Total de Pedidos</span>
          <div className="flex items-center space-x-2 mt-1">
            <ClipboardList className="h-4 w-4 text-rose-400" />
            <span className="text-base font-bold font-mono text-white">{stats.total}</span>
          </div>
        </div>

        <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850">
          <span className="block text-[9px] uppercase font-bold text-neutral-500 tracking-wider">En Cola / Pendiente</span>
          <div className="flex items-center space-x-2 mt-1">
            <Clock className="h-4 w-4 text-amber-400 animate-pulse" />
            <span className="text-base font-bold font-mono text-white">{stats.pending}</span>
          </div>
        </div>

        <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850">
          <span className="block text-[9px] uppercase font-bold text-neutral-500 tracking-wider">Entregado / Shipped</span>
          <div className="flex items-center space-x-2 mt-1">
            <ShoppingBag className="h-4 w-4 text-blue-400" />
            <span className="text-base font-bold font-mono text-white">{stats.shipped}</span>
          </div>
        </div>

        <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850">
          <span className="block text-[9px] uppercase font-bold text-neutral-500 tracking-wider">Finalizado & Pago</span>
          <div className="flex items-center space-x-2 mt-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span className="text-base font-bold font-mono text-white">{stats.completed + stats.paid}</span>
          </div>
        </div>
      </div>

      {/* Registrar Pedido Form drawer */}
      {showAddForm && (
        <div className="p-5 bg-neutral-950 border border-neutral-800 rounded-3xl animate-slide-down space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-850 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-450">Ficha de Registro de Pedido</h3>
            <span className="text-[10px] text-neutral-500 font-mono">ID: AUTOGENERADO</span>
          </div>

          <form onSubmit={handleSaveOrder} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Nombre del Cliente <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  value={orderForm.customerName}
                  onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })}
                  placeholder="Ej. Juan Pérez Mercedes"
                  className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Detalle o Artículo a Elaborar <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  value={orderForm.itemName}
                  onChange={(e) => setOrderForm({ ...orderForm, itemName: e.target.value })}
                  placeholder="Ej. 10 Tazas de Cerámica Sublimada"
                  className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white focus:outline-none focus:border-rose-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Cantidad</label>
                <input
                  type="number"
                  min="1"
                  value={orderForm.quantity}
                  onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })}
                  className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Importe Pactado RD$ (Opcional)</label>
                <input
                  type="number"
                  placeholder="Ej. 2500"
                  value={orderForm.totalPrice}
                  onChange={(e) => setOrderForm({ ...orderForm, totalPrice: e.target.value })}
                  className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Fecha de Entrada</label>
                <input
                  type="date"
                  value={orderForm.entryDate}
                  onChange={(e) => setOrderForm({ ...orderForm, entryDate: e.target.value })}
                  className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white focus:outline-none focus:border-rose-550"
                  required
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Fecha de Entrega/Salida</label>
                <input
                  type="date"
                  value={orderForm.deliveryDate}
                  onChange={(e) => setOrderForm({ ...orderForm, deliveryDate: e.target.value })}
                  className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white focus:outline-none focus:border-rose-550"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Estado Inicial</label>
                <select
                  value={orderForm.status}
                  onChange={(e) => setOrderForm({ ...orderForm, status: e.target.value as VaultOrder['status'] })}
                  className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white focus:outline-none cursor-pointer"
                >
                  <option value="No iniciado">No iniciado</option>
                  <option value="En proceso">En proceso</option>
                  <option value="En pausa">En pausa</option>
                  <option value="Enviado">Enviado</option>
                  <option value="Pago">Pago</option>
                  <option value="Finalizado">Finalizado</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Observaciones / Comentario Inicial</label>
                <input
                  type="text"
                  placeholder="Detalles de color, packaging, urgencia..."
                  value={orderForm.comments}
                  onChange={(e) => setOrderForm({ ...orderForm, comments: e.target.value })}
                  className="w-full text-xs rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-white focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-neutral-900 hover:bg-neutral-850 text-neutral-300 font-bold px-4 py-2.5 rounded-xl uppercase tracking-wider text-[10px] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-5 py-2.5 rounded-xl uppercase tracking-wider text-[10px] cursor-pointer"
              >
                Guardar Pedido
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filtration controls layout block */}
      <div className="p-4 bg-neutral-950 border border-neutral-850 rounded-2xl space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-neutral-900/30 p-2 rounded-xl border border-neutral-850">
          
          {/* Quick filter switch button array */}
          <div className="flex flex-wrap gap-1 text-[11px] font-semibold">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${filterType === 'all' ? 'bg-rose-600 text-white font-bold' : 'text-neutral-400 hover:text-white'}`}
            >
              Ver Todo
            </button>

            <button
              onClick={() => setFilterType('month')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${filterType === 'month' ? 'bg-rose-600 text-white font-bold' : 'text-neutral-400 hover:text-white'}`}
            >
              Por Mes ({filterMonthVal})
            </button>

            <button
              onClick={() => setFilterType('week')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${filterType === 'week' ? 'bg-rose-600 text-white font-bold' : 'text-neutral-400 hover:text-white'}`}
            >
              Por Semana del Año (Sem. {filterWeekVal})
            </button>

            <button
              onClick={() => setFilterType('yearWeek')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${filterType === 'yearWeek' ? 'bg-rose-600 text-white font-bold' : 'text-neutral-400 hover:text-white'}`}
            >
              Semana Actual (En Curso: {currentWeekNum})
            </button>
          </div>

          <div className="flex items-center space-x-2 text-[10.5px]">
            <ListFilter className="h-3.5 w-3.5 text-rose-500" />
            <span className="text-neutral-400 uppercase font-mono font-bold tracking-wider text-[9px]">Fugas de Filtro Activas</span>
          </div>
        </div>

        {/* Dynamic selector inputs for precise week or month specification */}
        {filterType === 'month' && (
          <div className="flex items-center space-x-3 text-xs bg-neutral-900/10 p-2.5 rounded-xl border border-neutral-850/60 animate-fade-in">
            <span className="text-neutral-400 font-medium">Seleccionar Mes de Consulta:</span>
            <select
              value={filterMonthVal}
              onChange={(e) => setFilterMonthVal(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1 text-white text-xs outline-none cursor-pointer"
            >
              {monthsList.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        )}

        {filterType === 'week' && (
          <div className="flex items-center space-x-3 text-xs bg-neutral-900/10 p-2.5 rounded-xl border border-neutral-850/60 animate-fade-in">
            <span className="text-neutral-400 font-medium font-sans">Seleccionar Semana del Año (1 - 53):</span>
            <input
              type="number"
              min="1"
              max="53"
              value={filterWeekVal}
              onChange={(e) => setFilterWeekVal(Number(e.target.value))}
              className="bg-neutral-900 border border-neutral-800 text-center rounded-lg w-16 py-1 text-white text-xs outline-none font-mono"
            />
          </div>
        )}

        {/* Second row of search and category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 h-3.5 w-3.5 text-neutral-500" />
            <input
              type="text"
              placeholder="Buscar por cliente, artículo o notas..."
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 text-xs pl-9 pr-4 py-2.5 rounded-xl outline-none text-white placeholder-neutral-500 focus:border-rose-550 transition-colors"
            />
          </div>

          <div>
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 text-xs px-3 py-2.5 rounded-xl text-white outline-none cursor-pointer"
            >
              <option value="all">Filtrar por Estado (Todos)</option>
              <option value="No iniciado">Estado: No iniciado</option>
              <option value="En proceso">Estado: En proceso</option>
              <option value="En pausa">Estado: En pausa</option>
              <option value="Enviado">Estado: Enviado</option>
              <option value="Pago">Estado: Pago</option>
              <option value="Finalizado">Estado: Finalizado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table Records Block */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-light">
            <thead className="bg-neutral-900 text-neutral-400 text-[9.5px] font-bold uppercase tracking-widest h-11 border-b border-neutral-850">
              <tr>
                <th className="pl-4 py-2.5">Cliente</th>
                <th className="py-2.5">Artículo / Pedido</th>
                <th className="py-2.5">Fechas (In / Out)</th>
                <th className="py-2.5">Cantidad & Costo</th>
                <th className="py-2.5">Comentarios de Producción</th>
                <th className="py-2.5">Estado actual</th>
                <th className="py-2.5 text-center pr-4">Opciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900 text-[11px]">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-neutral-500 italic">
                    Sin órdenes registradas que cumplan los criterios de filtración.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => {
                  const daysLeft = Math.ceil(
                    (new Date(order.deliveryDate + 'T00:00:00').getTime() - new Date().getTime()) / 86450000
                  );

                  return (
                    <tr key={order.id} className="hover:bg-neutral-900/50 transition">
                      
                      {/* Customer Name */}
                      <td className="pl-4 py-3 font-semibold text-white">
                        <div className="truncate max-w-[140px]" title={order.customerName}>
                          {order.customerName}
                        </div>
                        <span className="block text-[8px] font-light text-neutral-500 uppercase tracking-widest mt-0.5">
                          ORD-{order.id.slice(-4).toUpperCase()}
                        </span>
                      </td>

                      {/* Detail details */}
                      <td className="py-3 text-neutral-200">
                        <div className="truncate max-w-[160px]" title={order.itemName}>
                          {order.itemName}
                        </div>
                      </td>

                      {/* Dates IN / OUT */}
                      <td className="py-3">
                        <div className="space-y-0.5">
                          <span className="flex items-center text-neutral-400 text-[10px]">
                            <Calendar className="h-2.5 w-2.5 mr-1 text-rose-500/80 shrink-0" />
                            In: {order.entryDate}
                          </span>
                          <span className={`flex items-center text-[10px] ${daysLeft < 0 ? 'text-rose-400 font-medium' : daysLeft <= 1 ? 'text-amber-400 font-medium' : 'text-emerald-400'}`}>
                            {daysLeft < 0 ? '⚠️ Demora: ' : '⌛ Entrega: '}
                            {order.deliveryDate}
                          </span>
                        </div>
                      </td>

                      {/* Quantity & cash value */}
                      <td className="py-3 text-white font-mono">
                        <span className="font-bold underline text-neutral-300">{order.quantity} pza(s)</span>
                        {order.totalPrice && (
                          <div className="text-[9px] text-rose-400 mt-0.5 font-bold">
                            RD$ {order.totalPrice.toLocaleString('es-DO')}
                          </div>
                        )}
                      </td>

                      {/* Comments block */}
                      <td className="py-3">
                        {editingOrderId === order.id ? (
                          <div className="flex items-center space-x-1.5">
                            <input
                              type="text"
                              value={editingComments}
                              onChange={(e) => setEditingComments(e.target.value)}
                              className="bg-neutral-900 border border-neutral-850 px-2 py-1 rounded text-[10.5px] text-white w-32 focus:outline-none"
                              placeholder="Editar anotación..."
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveQuickComments(order.id)}
                              className="text-emerald-400 hover:text-emerald-300 cursor-pointer p-0.5"
                              title="Guardar comentario"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => setEditingOrderId(null)}
                              className="text-neutral-500 hover:text-white cursor-pointer p-0.5"
                              title="Cancelar"
                            >
                              <RotateCcw className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-start space-x-1 group max-w-[200px]">
                            <p className="text-neutral-400 font-light italic leading-relaxed text-[10px] truncate max-w-[170px]" title={order.comments || 'Sin comentarios'}>
                              {order.comments || '(Sin comentarios)'}
                            </p>
                            <button
                              onClick={() => {
                                setEditingOrderId(order.id);
                                setEditingComments(order.comments || '');
                              }}
                              className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-rose-450 p-0.5 transition cursor-pointer shrink-0"
                              title="Editar anotaciones"
                            >
                              <Edit className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Status Dropdowns */}
                      <td className="py-3">
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value as VaultOrder['status'])}
                          className={`text-[9.5px] font-bold rounded-full px-2 py-1 uppercase tracking-wide cursor-pointer outline-none border focus:ring-0 ${
                            order.status === 'No iniciado' ? 'bg-neutral-900 text-neutral-400 border-neutral-800' :
                            order.status === 'En proceso' ? 'bg-amber-500/10 text-amber-400 border-amber-500/25' :
                            order.status === 'En pausa' ? 'bg-rose-500/10 text-rose-400 border-rose-500/25' :
                            order.status === 'Enviado' ? 'bg-blue-500/10 text-blue-400 border-blue-500/25' :
                            order.status === 'Pago' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25' :
                            'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                          }`}
                        >
                          <option value="No iniciado">No iniciado</option>
                          <option value="En proceso">En proceso</option>
                          <option value="En pausa">En pausa</option>
                          <option value="Enviado">Enviado</option>
                          <option value="Pago">Pago</option>
                          <option value="Finalizado">Finalizado</option>
                        </select>
                      </td>

                      {/* Row Delete option */}
                      <td className="py-3 text-center pr-4">
                        <button
                          onClick={() => handleDeleteOrder(order.id, order.customerName)}
                          className="text-neutral-550 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-500/5 transition cursor-pointer"
                          title="Eliminar registro"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    
    </div>
  );
}
