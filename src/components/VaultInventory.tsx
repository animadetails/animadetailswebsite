import { useState, useMemo, ChangeEvent, FormEvent } from 'react';
import { 
  Plus, Search, Filter, Trash2, Edit3, ArrowLeft, UploadCloud, 
  HelpCircle, AlertCircle, Sparkles, FileSpreadsheet, Percent, RotateCcw
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { BusinessVault, Product, parseCSVInventory } from '../lib/vaultStore';

interface VaultInventoryProps {
  vault: BusinessVault;
  onUpdateInventory: (updatedInv: Product[]) => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function VaultInventory({ vault, onUpdateInventory, onShowToast }: VaultInventoryProps) {
  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // New or Edit modal state
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Product Form state
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    price: '',
    cost: '',
    stock: '',
    category: 'Termos'
  });

  // Bulk CSV section state
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [rawCSVText, setRawCSVText] = useState('');
  const [csvPreview, setCsvPreview] = useState<Omit<Product, 'id'>[]>([]);
  const [uploadedFileName, setUploadedFileName] = useState('');

  // Unique categories list helper
  const categoriesList = useMemo(() => {
    const list = new Set<string>();
    vault.inventory.forEach(p => {
      if (p.category) list.add(p.category);
    });
    return Array.from(list);
  }, [vault.inventory]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return vault.inventory.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = selectedCategory === 'all' || p.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [vault.inventory, searchQuery, selectedCategory]);

  // Handle Form open for creation
  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      sku: `ART-${Math.floor(Math.random() * 9000 + 1000)}`,
      price: '',
      cost: '',
      stock: '20',
      category: categoriesList[0] || 'General'
    });
    setShowForm(true);
  };

  // Handle Form open for edits
  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      sku: p.sku,
      price: String(p.price),
      cost: String(p.cost),
      stock: String(p.stock),
      category: p.category || 'General'
    });
    setShowForm(true);
  };

  // Handle Save
  const handleSaveProduct = (e: FormEvent) => {
    e.preventDefault();
    const { name, sku, price, cost, stock, category } = formData;
    
    if (!name.trim() || !sku.trim()) {
      onShowToast('El nombre del artículo y el SKU son obligatorios', 'error');
      return;
    }

    const priceVal = parseFloat(price);
    const costVal = parseFloat(cost);
    const stockVal = parseInt(stock, 10);

    if (isNaN(priceVal) || priceVal <= 0) {
      onShowToast('Por favor introduzca un precio de venta válido', 'error');
      return;
    }
    if (isNaN(costVal) || costVal < 0) {
      onShowToast('Por favor introduzca un costo unitario válido', 'error');
      return;
    }
    if (isNaN(stockVal) || stockVal < 0) {
      onShowToast('Por favor introduzca una cantidad de stock válida', 'error');
      return;
    }

    let updatedInventory = [...vault.inventory];

    if (editingProduct) {
      // Edit mode
      updatedInventory = updatedInventory.map(p => 
        p.id === editingProduct.id 
          ? { ...p, name, sku, price: priceVal, cost: costVal, stock: stockVal, category } 
          : p
      );
      onShowToast('Artículo editado correctamente');
    } else {
      // Create mode
      if (vault.inventory.some(p => p.sku === sku)) {
        onShowToast(`⚠️ Error: Ya existe un producto con el SKU "${sku}"`, 'error');
        return;
      }
      const newProd: Product = {
        id: `p-${Date.now()}`,
        name,
        sku,
        price: priceVal,
        cost: costVal,
        stock: stockVal,
        category
      };
      updatedInventory = [newProd, ...updatedInventory];
      onShowToast('Nuevo artículo añadido al catálogo');
    }

    onUpdateInventory(updatedInventory);
    setShowForm(false);
  };

  // Handle Delete
  const handleDeleteProduct = (id: string, name: string) => {
    if (!window.confirm(`¿Seguro que deseas catalogar y eliminar permanentemente "${name}"?`)) return;
    const updatedInventory = vault.inventory.filter(p => p.id !== id);
    onUpdateInventory(updatedInventory);
    onShowToast(`El artículo "${name}" ha sido retirado`);
  };

  const handleClearAllInventory = () => {
    if (window.confirm('¿Seguro que deseas eliminar TODO el inventario del almacén virtual? Esta acción es irreversible.')) {
      onUpdateInventory([]);
      onShowToast('Todo el inventario ha sido elmininado con éxito', 'success');
    }
  };

  // Handle Excel / CSV File upload or Drag-and-Drop
  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    const reader = new FileReader();
    const fileExt = file.name.split('.').pop()?.toLowerCase();

    if (fileExt === 'csv') {
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setRawCSVText(text);
        const parsed = parseCSVInventory(text);
        if (parsed.length > 0) {
          setCsvPreview(parsed);
          onShowToast(`Archivo CSV "${file.name}" leído correctamente: ${parsed.length} artículos detectados`, 'success');
        } else {
          onShowToast('El archivo CSV no contiene registros válidos', 'error');
        }
      };
      reader.readAsText(file);
    } else if (fileExt === 'xlsx' || fileExt === 'xls') {
      reader.onload = (event) => {
        try {
          const data = new Uint8Array(event.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

          const parsedProducts: Omit<Product, 'id'>[] = [];

          for (let i = 0; i < rawRows.length; i++) {
            const cells = rawRows[i];
            if (!cells || cells.length < 2) continue;

            const nameStr = String(cells[0] || '').trim();
            const skuStr = String(cells[1] || '').trim();

            if (!nameStr && !skuStr) continue;

            // Skip headers if matches label patterns
            if (
              nameStr.toLowerCase().includes('nombre') || 
              nameStr.toLowerCase().includes('producto') || 
              skuStr.toLowerCase().includes('sku')
            ) {
              continue;
            }

            const name = nameStr || 'Producto sin nombre';
            const sku = skuStr || `SKU-${Math.floor(Math.random() * 9000 + 1000)}`;
            const price = parseFloat(String(cells[2] || '0')) || 0;
            const cost = parseFloat(String(cells[3] || '0')) || 0;
            const stock = parseInt(String(cells[4] || '0'), 10) || 0;
            const category = String(cells[5] || 'General').trim();

            parsedProducts.push({
              name,
              sku,
              price,
              cost,
              stock,
              category
            });
          }

          if (parsedProducts.length > 0) {
            setCsvPreview(parsedProducts);
            // Regenerate CSV-like string for standard textarea visibility
            const csvRows = parsedProducts.map(p => `${p.name},${p.sku},${p.price},${p.cost},${p.stock},${p.category}`);
            setRawCSVText(csvRows.join('\n'));
            onShowToast(`Archivo Excel "${file.name}" leído correctamente: ${parsedProducts.length} artículos detectados`, 'success');
          } else {
            onShowToast('El archivo Excel no contiene filas de datos formateadas correctamente', 'error');
          }
        } catch (error) {
          console.error(error);
          onShowToast('Error al procesar el archivo Excel binario o de múltiples hojas', 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      onShowToast('Formato no soportado. Debe usar un archivo con extensión .csv, .xlsx o .xls', 'error');
    }
  };

  // Validate CSV text block
  const handleValidateCSV = () => {
    if (!rawCSVText.trim()) {
      onShowToast('Por favor sube un archivo o pega algunos datos de Excel/CSV primero', 'error');
      return;
    }
    const parsed = parseCSVInventory(rawCSVText);
    if (parsed.length === 0) {
      onShowToast('No se pudieron extraer datos válidos. Revisa el formato del ejemplo', 'error');
      return;
    }
    setCsvPreview(parsed);
    onShowToast(`Se detectaron ${parsed.length} artículos en la cola de importación`);
  };

  // Finalize bulk upload merge
  const handleCommitBulkUpload = () => {
    if (csvPreview.length === 0) return;

    let mergedInventory = [...vault.inventory];
    let inserted = 0;
    let updated = 0;

    csvPreview.forEach(p => {
      const matchIdx = mergedInventory.findIndex(item => item.sku.toLowerCase() === p.sku.toLowerCase());
      if (matchIdx !== -1) {
        // Update stock and credentials
        mergedInventory[matchIdx] = {
          ...mergedInventory[matchIdx],
          name: p.name,
          price: p.price,
          cost: p.cost,
          stock: mergedInventory[matchIdx].stock + p.stock, // aggregate stock
          category: p.category
        };
        updated++;
      } else {
        // Insert new
        mergedInventory.push({
          id: `p-bulk-${Date.now()}-${Math.floor(Math.random() * 1000 + 100)}`,
          ...p
        });
        inserted++;
      }
    });

    onUpdateInventory(mergedInventory);
    onShowToast(`Carga masiva completada: ${inserted} insertados, ${updated} con stock consolidado`);
    setShowBulkUpload(false);
    setRawCSVText('');
    setCsvPreview([]);
    setUploadedFileName('');
  };

  return (
    <div className="space-y-6 text-neutral-100 animate-fade-in pb-12">
      
      {/* Title & action controllers */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-950 p-5 rounded-3xl border border-neutral-850">
        <div>
          <span className="block text-xs font-bold text-rose-450 uppercase tracking-widest">Almacén e Inventario</span>
          <h2 className="text-xl font-serif text-white font-light mt-1">Catálogo de Artículos Grabados & Personalizados</h2>
          <p className="text-[10.5px] text-neutral-400 font-light mt-1 max-w-xl">
            Modifica, añade y controla los inventarios a mano de cada artículo promocional o de marca. 
            Permite la importación masiva directamente copiando tu planificador Excel.
          </p>
        </div>
        <div className="flex shrink-0 items-center space-x-2.5 w-full sm:w-auto">
          <button
            onClick={() => setShowBulkUpload(!showBulkUpload)}
            className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 border border-dashed border-neutral-800 hover:border-rose-400/50 bg-neutral-900 hover:bg-neutral-900/80 px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer text-neutral-300 hover:text-white"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
            <span>{showBulkUpload ? 'Vista Catálogo' : 'Importación Masiva'}</span>
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-rose-955/20 transition hover:scale-[1.02] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Añadir Producto</span>
          </button>
          <button
            onClick={handleClearAllInventory}
            className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 bg-red-650 hover:bg-red-650 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition hover:scale-[1.02] cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Borrar todo</span>
          </button>
        </div>
      </div>

      {/* RENDER MODAL FORM */}
      {showForm && (
        <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-850 space-y-4 animate-fade-in relative z-10">
          <h3 className="text-sm font-bold uppercase tracking-wider text-rose-400">
            {editingProduct ? `Editar Artículo: ${editingProduct.name}` : 'Crear Nuevo Artículo Corporativo'}
          </h3>

          <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Campo 1: Nombre */}
            <div className="col-span-1 md:col-span-2">
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Nombre del Artículo</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Ej. Termo Grabado Laser 30oz Personalizado"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white focus:outline-none focus:border-rose-400"
              />
            </div>

            {/* Campo 2: SKU */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Código Único / SKU</label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData({...formData, sku: e.target.value})}
                placeholder="Ej. TR-30OZ"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white font-mono focus:outline-none focus:border-rose-400"
              />
            </div>

            {/* Campo 3: Precio de venta */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Precio de Venta (RD$)</label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                placeholder="Ej. 1200"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white font-mono focus:outline-none focus:border-rose-400"
              />
            </div>

            {/* Campo 4: Costo Unitario */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Costo Unitario Material (RD$)</label>
              <input
                type="number"
                step="0.01"
                value={formData.cost}
                onChange={(e) => setFormData({...formData, cost: e.target.value})}
                placeholder="Ej. 450"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white font-mono focus:outline-none focus:border-rose-400"
              />
            </div>

            {/* Campo 5: Stock Actual */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Cantidad de Stock a Mano</label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: e.target.value})}
                placeholder="Ej. 24"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white font-mono focus:outline-none focus:border-rose-400"
              />
            </div>

            {/* Campo 6: Categoría */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Categoría de Artículo</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-white focus:outline-none focus:border-rose-400 cursor-pointer appearance-none"
              >
                <option value="Termos">Termos</option>
                <option value="Agendas">Agendas</option>
                <option value="Tazas">Tazas</option>
                <option value="Vasos">Vasos</option>
                <option value="Bolígrafos">Bolígrafos</option>
                <option value="Bolsas">Bolsas</option>
                <option value="Oficina">Oficina</option>
                <option value="Estuches">Estuches</option>
                <option value="General">General / Otros</option>
              </select>
            </div>

            {/* Acciones del formulario */}
            <div className="col-span-1 md:col-span-2 pt-2.5 flex items-center justify-end space-x-2.5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-neutral-800 hover:border-neutral-700 bg-neutral-900 px-4 py-2.5 rounded-xl text-neutral-350 hover:text-white font-bold transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-xl font-bold transition cursor-pointer"
              >
                Guardar Artículo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RENDER BULK UPLOAD SHEET */}
      {showBulkUpload && (
        <div className="bg-neutral-950 p-6 rounded-3xl border border-neutral-850 space-y-5 animate-fade-in relative">
          <div className="flex items-center space-x-2">
            <span className="p-1 rounded bg-emerald-500/10 text-emerald-400">
              <FileSpreadsheet className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400">Importación Masiva de Catálogo (Excel / Google Sheets)</h3>
          </div>

          <p className="text-[10.5px] text-neutral-400 font-light max-w-3xl leading-relaxed">
            Puedes pegar filas directamente desde una hoja de cálculo. Cada línea debe seguir este formato secuencial 
            separado por comas ó tabulaciones: <br/>
            <code className="bg-neutral-900 text-neutral-200 px-2 py-0.5 rounded font-mono text-[9px] block mt-1.5 w-auto max-w-lg">
              Nombre Producto, SKU, PrecioVenta, CostoMaterial, StockInicial, Categoría
            </code>
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {/* FILE UPLOAD DRAG-AND-DROP CONTAINER */}
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Opción 1: Subir Archivo Excel o CSV</label>
                <div className="border-2 border-dashed border-neutral-800 hover:border-emerald-500/50 rounded-2xl p-4 flex flex-col items-center justify-center bg-neutral-900/30 relative cursor-pointer hover:bg-neutral-900/50 transition group min-h-[110px] text-center">
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <UploadCloud className="h-6 w-6 text-neutral-500 group-hover:text-emerald-405 transition mb-1.5" />
                  <span className="text-xs font-bold text-neutral-300 group-hover:text-white transition">
                    {uploadedFileName ? `✓ ${uploadedFileName}` : 'Arrastra o selecciona tu archivo'}
                  </span>
                  <span className="text-[9.5px] text-neutral-500 mt-1">
                    Carga directa de .xlsx, .xls de Excel o .csv
                  </span>
                </div>
              </div>

              {/* MANUAL TEXTAREA ASSISTANT */}
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Opción 2: O Copiar y Pegar Texto Plano</label>
                <textarea
                  value={rawCSVText}
                  onChange={(e) => {
                    setRawCSVText(e.target.value);
                    if (uploadedFileName) setUploadedFileName('');
                  }}
                  placeholder={`Termo Laser Luxury,TR-KINGS,1600,650,25,Termos\nCaja Corporativa VIP Sol,CX-VIP-01,2400,1100,5,Estuches`}
                  rows={4}
                  className="w-full rounded-2xl border border-neutral-850 bg-neutral-900 px-4 py-3 text-[11px] font-mono text-neutral-200 focus:outline-none focus:border-emerald-500 resize-none placeholder-neutral-600"
                />
                <div className="mt-2.5 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRawCSVText('Termo Laser Luxury Premium,TR-LUX,1650,550,45,Termos\nPlaca Acrílico Reconocimiento,PL-ACR,1400,450,12,Premios\nSet Lapiceros Ejecutivos,SL-EXEC,750,220,10,Bolígrafos');
                      setUploadedFileName('');
                    }}
                    className="bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-[10px] text-neutral-400 hover:text-white px-2.5 py-1.5 rounded-lg transition"
                  >
                    Cargar Demostración
                  </button>
                  <button
                    onClick={handleValidateCSV}
                    className="bg-neutral-900 hover:bg-neutral-800 border border-emerald-500/40 text-emerald-400 hover:text-emerald-300 px-3.5 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer"
                  >
                    ✓ Validar Formato
                  </button>
                </div>
              </div>
            </div>

            {/* Preview panel */}
            <div className="bg-neutral-900/50 border border-neutral-850 p-4 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-2">Artículos para Importación ({csvPreview.length})</span>
                {csvPreview.length === 0 ? (
                  <div className="flex flex-col items-center justify-center text-center py-8 text-neutral-500 italic font-light text-xs">
                    <AlertCircle className="h-6 w-6 text-neutral-700 mb-1.5" />
                    Pega los datos del CSV y haz clic en validar para ver los artículos previsualizados de inmediato.
                  </div>
                ) : (
                  <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1 text-[10px] font-mono">
                    {csvPreview.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-1.5 rounded bg-neutral-950 border border-neutral-850">
                        <span className="text-neutral-200 line-clamp-1 max-w-[150px]">{item.name}</span>
                        <span className="text-neutral-400 uppercase">SKU: {item.sku}</span>
                        <span className="text-emerald-400 font-bold">Stock: +{item.stock}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {csvPreview.length > 0 && (
                <div className="border-t border-neutral-850 pt-2.5 mt-3 flex items-center justify-between">
                  <span className="text-[10px] text-neutral-400 font-light flex items-center">
                    <Sparkles className="h-3 w-3 text-amber-400 mr-1" />
                    Los SKU coincidentes sumarán existencias.
                  </span>
                  <button
                    onClick={handleCommitBulkUpload}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
                  >
                    Confirmar e Importar {csvPreview.length} Ítems
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FILTER CONTROLLERS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Campo buscador */}
        <div className="relative col-span-2">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre de artículo o SKU..."
            className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-rose-400 font-light"
          />
        </div>

        {/* Categorías filter */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full rounded-2xl border border-neutral-800 bg-neutral-950 pl-9 pr-8 py-2.5 text-xs text-white focus:outline-none appearance-none cursor-pointer"
          >
            <option value="all">Ver todas las categorías</option>
            {categoriesList.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Extreme Responsiveness Segment */}
      <div className="bg-neutral-950 rounded-3xl border border-neutral-850 overflow-hidden">
        
        {/* DESKTOP VIEW: High Information Density Table */}
        <div className="hidden md:block">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 text-neutral-500 text-xs italic font-light">
              Ningún artículo concuerda con los criterios de búsqueda o filtrado.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-900 text-neutral-400 border-b border-neutral-850 text-[10px] font-bold uppercase tracking-widest h-11">
                <tr>
                  <th className="pl-6">SKU / Código</th>
                  <th>Detalle Artículo</th>
                  <th>Categoría</th>
                  <th>Costo Material (RD$)</th>
                  <th>Precio Venta (RD$)</th>
                  <th>Margen Bruto</th>
                  <th>Stock Virtual</th>
                  <th className="pr-6 text-right">Ejes de Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-850 font-light text-neutral-300">
                {filteredProducts.map((p) => {
                  const profitRatio = p.price > 0 ? ((p.price - p.cost) / p.price) * 100 : 0;
                  const isLowStock = p.stock < 5;

                  return (
                    <tr key={p.id} className="hover:bg-neutral-900/35 transition duration-150 h-14">
                      {/* SKU */}
                      <td className="pl-6 font-mono text-[10.5px] font-semibold text-neutral-400">{p.sku}</td>
                      
                      {/* Name */}
                      <td>
                        <span className="font-semibold text-neutral-100 block">{p.name}</span>
                      </td>

                      {/* Category */}
                      <td>
                        <span className="inline-block bg-neutral-905 border border-neutral-800 text-[10px] px-2 py-0.5 rounded-lg text-neutral-400 font-medium">
                          {p.category || 'General'}
                        </span>
                      </td>

                      {/* Cost */}
                      <td className="font-mono text-neutral-400">RD$ {p.cost.toFixed(2)}</td>
                      
                      {/* Price */}
                      <td className="font-mono text-neutral-200 font-semibold">RD$ {p.price.toFixed(2)}</td>
                      
                      {/* Margin */}
                      <td>
                        <span className={`inline-flex items-center space-x-1 font-mono text-[10.5px] font-bold ${
                          profitRatio >= 50 ? 'text-emerald-400 bg-emerald-500/10' : 'text-neutral-400 bg-neutral-900'
                        } px-2 py-0.5 rounded-lg`}>
                          <Percent className="h-3 w-3 shrink-0" />
                          <span>{profitRatio.toFixed(0)}%</span>
                        </span>
                      </td>

                      {/* Stock Virtual */}
                      <td>
                        <div className="flex items-center space-x-2">
                          <span className={`h-2.5 w-2.5 rounded-full ${
                            isLowStock ? 'bg-rose-500 animate-pulse' : p.stock < 15 ? 'bg-amber-400' : 'bg-emerald-500'
                          }`} />
                          <span className={`font-mono text-[11px] font-bold ${isLowStock ? 'text-rose-500 font-extrabold' : 'text-neutral-300'}`}>
                            {p.stock} Uds.
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="pr-6 text-right space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white transition cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 border border-neutral-800 hover:border-rose-900 text-neutral-400 hover:text-rose-500 transition cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* MOBILE VIEW: Touch-optimized Responsive Cards */}
        <div className="block md:hidden">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-10 text-neutral-500 text-xs italic font-light p-4">
              Ningún artículo concuerda con las búsquedas.
            </div>
          ) : (
            <div className="divide-y divide-neutral-850">
              {filteredProducts.map((p) => {
                const profitRatio = p.price > 0 ? ((p.price - p.cost) / p.price) * 100 : 0;
                const isLowStock = p.stock < 5;
                const progressWidth = Math.min(100, (p.stock / 60) * 100);

                return (
                  <div key={p.id} className="p-4 space-y-3 hover:bg-neutral-900/10">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-rose-400/80 font-bold uppercase tracking-wider block">{p.sku}</span>
                        <h4 className="text-xs font-bold text-neutral-100 mt-1 leading-snug">{p.name}</h4>
                        <span className="inline-block bg-neutral-900 border border-neutral-800 text-[9px] px-1.5 py-0.5 rounded-md text-neutral-400 font-medium mt-1">
                          {p.category}
                        </span>
                      </div>
                      <div className="flex space-x-1 shrink-0">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-neutral-300 hover:text-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="p-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-neutral-400 hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Costing values list */}
                    <div className="grid grid-cols-3 gap-2 text-[10px] bg-neutral-950 p-2.5 rounded-xl border border-neutral-900">
                      <div>
                        <span className="block text-neutral-500 uppercase tracking-widest text-[8px]">Costo Base</span>
                        <span className="font-mono font-bold text-neutral-350">RD$ {p.cost}</span>
                      </div>
                      <div>
                        <span className="block text-neutral-500 uppercase tracking-widest text-[8px]">Venta RD$</span>
                        <span className="font-mono font-bold text-neutral-200">RD$ {p.price}</span>
                      </div>
                      <div>
                        <span className="block text-neutral-500 uppercase tracking-widest text-[8px]">Margen</span>
                        <span className="font-mono font-bold text-emerald-400">{profitRatio.toFixed(0)}%</span>
                      </div>
                    </div>

                    {/* Responsive Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-neutral-500 font-light">Disponibilidad en Almacén</span>
                        <span className={`font-mono font-bold ${isLowStock ? 'text-rose-500 animate-pulse' : 'text-neutral-300'}`}>
                          {p.stock} UNIDADES
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            isLowStock ? 'bg-rose-500' : p.stock < 15 ? 'bg-amber-400' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${progressWidth}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
