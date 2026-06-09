export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  category: string;
}

export interface InvoiceItem {
  id: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerRnc?: string;
  date: string;
  items: InvoiceItem[];
  subtotal: number;
  itbis: number; // 18%
  propina: number; // 10%
  total: number;
  paymentMethod: 'Efectivo' | 'Transferencia' | 'Tarjeta';
  description?: string;
}

export interface VaultExpense {
  id: string;
  name: string;
  amount: number;
  date: string;
  category: string;
}

export interface BankEvent {
  id: string;
  type: 'deposito' | 'retiro' | 'venta' | 'gasto';
  title: string;
  amount: number;
  date: string;
  balanceAfter: number;
}

export interface VaultOrder {
  id: string;
  customerName: string;
  itemName: string;
  entryDate: string; // Fecha de Entrada YYYY-MM-DD
  deliveryDate: string; // Fecha de Salida/Entrega YYYY-MM-DD
  status: 'No iniciado' | 'En proceso' | 'En pausa' | 'Enviado' | 'Pago' | 'Finalizado';
  comments?: string;
  quantity: number;
  totalPrice?: number;
}

export interface BusinessVault {
  id: string;
  name: string;
  owner: string;
  username: string;
  passwordHash: string; // Used for simple authorization in demo
  inventory: Product[];
  invoices: Invoice[];
  expenses: VaultExpense[];
  bankBalance: number;
  bankHistory: BankEvent[];
  logo?: string;
  businessType?: string; // a que se dedica
  rnc?: string; // RNC opcional
  location?: string; // ubicacion
  whatsapp?: string; // numero de whatsapp
  email?: string; // correo
  orders?: VaultOrder[]; // List of current orders
}

const PRESET_VAULTS: BusinessVault[] = [
  {
    id: 'vault-1',
    name: 'AnimaDetails - Personalizaciones',
    owner: 'Anima Team',
    username: 'animadetails',
    passwordHash: 'anima2026',
    logo: 'https://lh3.googleusercontent.com/d/1te8exntmfyNoH-qexhv3XuJoExG1cCdC',
    inventory: [
      { id: 'p1', name: 'Termo Grabado Laser 30oz', sku: 'TR-30OZ', price: 1200, cost: 450, stock: 24, category: 'Termos' },
      { id: 'p2', name: 'Agenda Cuero Premium Grabada', sku: 'AC-PREM', price: 1500, cost: 600, stock: 3, category: 'Agendas' },
      { id: 'p3', name: 'Bolígrafo de Metal con Estuche', sku: 'BL-MET', price: 350, cost: 120, stock: 45, category: 'Bolígrafos' },
      { id: 'p4', name: 'Vaso Térmico de Acero Inoxidable', sku: 'VT-SS', price: 950, cost: 380, stock: 15, category: 'Vasos' },
      { id: 'p5', name: 'Taza de Cerámica Personalizada', sku: 'TZ-CER', price: 450, cost: 150, stock: 2, category: 'Tazas' },
      { id: 'p6', name: 'Tote Bag de Lona Ecológica', sku: 'TB-ECO', price: 650, cost: 220, stock: 60, category: 'Bolsas' }
    ],
    invoices: [
      {
        id: 'inv-1',
        invoiceNumber: 'FAC-2026-001',
        customerName: 'Constructora Dominicana SRL',
        customerRnc: '131-12345-6',
        date: '2026-05-10',
        items: [
          { id: 'p1', name: 'Termo Grabado Laser 30oz', sku: 'TR-30OZ', price: 1200, quantity: 10 },
          { id: 'p3', name: 'Bolígrafo de Metal con Estuche', sku: 'BL-MET', price: 350, quantity: 15 }
        ],
        subtotal: 17250,
        itbis: 3105,
        propina: 0,
        total: 20355,
        paymentMethod: 'Transferencia'
      },
      {
        id: 'inv-2',
        invoiceNumber: 'FAC-2026-002',
        customerName: 'Laura Almonte Pérez',
        date: '2026-05-18',
        items: [
          { id: 'p2', name: 'Agenda Cuero Premium Grabada', sku: 'AC-PREM', price: 1500, quantity: 2 },
          { id: 'p4', name: 'Vaso Térmico de Acero Inoxidable', sku: 'VT-SS', price: 950, quantity: 1 }
        ],
        subtotal: 3950,
        itbis: 711,
        propina: 395,
        total: 5056,
        paymentMethod: 'Tarjeta'
      }
    ],
    expenses: [
      { id: 'exp-1', name: 'Suministros de Acero en Bruto', amount: 8500, date: '2026-05-02', category: 'Materiales' },
      { id: 'exp-2', name: 'Alquiler del Taller Santo Domingo Este', amount: 12000, date: '2026-05-05', category: 'Alquiler' },
      { id: 'exp-3', name: 'Servicio de Despacho Logístico', amount: 3500, date: '2026-05-15', category: 'Envío' }
    ],
    bankBalance: 125500,
    bankHistory: [
      { id: 'h0', type: 'deposito', title: 'Balance Inicial Reconciliado', amount: 110000, date: '2026-05-01', balanceAfter: 110000 },
      { id: 'h1', type: 'gasto', title: 'Gastos: Suministros de Acero en Bruto', amount: 8500, date: '2026-05-02', balanceAfter: 101500 },
      { id: 'h2', type: 'gasto', title: 'Gastos: Alquiler del Taller Santo Domingo Este', amount: 12000, date: '2026-05-05', balanceAfter: 89500 },
      { id: 'h3', type: 'venta', title: 'Venta: FAC-2026-001', amount: 20355, date: '2026-05-10', balanceAfter: 109855 },
      { id: 'h4', type: 'gasto', title: 'Gastos: Servicio de Despacho Logístico', amount: 3500, date: '2026-05-15', balanceAfter: 106355 },
      { id: 'h5', type: 'venta', title: 'Venta: FAC-2026-002', amount: 5056, date: '2026-05-18', balanceAfter: 111411 }
    ]
  },
  {
    id: 'vault-2',
    name: 'Luxury Gifts RD (Corporativos)',
    owner: 'Anabel Mercedes',
    username: 'luxurygifts',
    passwordHash: 'luxury2026',
    inventory: [
      { id: 'lp1', name: 'Caja de Regalo Corporativa Ejecutiva', sku: 'CX-EXEC', price: 3500, cost: 1800, stock: 12, category: 'Estuches' },
      { id: 'lp2', name: 'Copa de Cristal Grabada a Mano', sku: 'CP-CRIS', price: 800, cost: 300, stock: 4, category: 'Cristalería' },
      { id: 'lp3', name: 'Set de Escritorio de Madera Noble', sku: 'SET-MAD', price: 4500, cost: 2100, stock: 8, category: 'Oficina' },
      { id: 'lp4', name: 'Termo Inteligente con Pantalla LED', sku: 'TI-LED', price: 1800, cost: 750, stock: 30, category: 'Termos' },
      { id: 'lp5', name: 'Paraguas Ejecutivo Premium', sku: 'PG-PREM', price: 1100, cost: 480, stock: 1, category: 'Accesorios' }
    ],
    invoices: [
      {
        id: 'inv-l1',
        invoiceNumber: 'FAC-2026-001',
        customerName: 'Banco Múltiple Quisqueya',
        customerRnc: '101-98765-4',
        date: '2026-05-12',
        items: [
          { id: 'lp1', name: 'Caja de Regalo Corporativa Ejecutiva', sku: 'CX-EXEC', price: 3500, quantity: 5 }
        ],
        subtotal: 17500,
        itbis: 3150,
        propina: 0,
        total: 20650,
        paymentMethod: 'Transferencia'
      }
    ],
    expenses: [
      { id: 'lexp-1', name: 'Compra Embalajes & Cajas de Madera', amount: 15000, date: '2026-05-04', category: 'Materiales' },
      { id: 'lexp-2', name: 'Publicidad Digital Instagram & FB Ads', amount: 6200, date: '2026-05-09', category: 'Publicidad' }
    ],
    bankBalance: 280450,
    bankHistory: [
      { id: 'lh0', type: 'deposito', title: 'Conversión de Caja & Fondo Inicial', amount: 281000, date: '2026-05-01', balanceAfter: 281000 },
      { id: 'lh1', type: 'gasto', title: 'Gastos: Compra Embalajes & Cajas de Madera', amount: 15000, date: '2026-05-04', balanceAfter: 266000 },
      { id: 'lh2', type: 'gasto', title: 'Gastos: Publicidad Digital Instagram & FB Ads', amount: 6200, date: '2026-05-09', balanceAfter: 259800 },
      { id: 'lh3', type: 'venta', title: 'Venta: FAC-2026-001', amount: 20650, date: '2026-05-12', balanceAfter: 280450 }
    ]
  }
];

export function getVaults(): BusinessVault[] {
  const stored = localStorage.getItem('animadetails_vaults_db');
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as BusinessVault[];
      let changed = false;
      parsed.forEach(v => {
        if (v.id === 'vault-1' && (!v.logo || v.logo.includes('animadetails.com') || v.logo.includes('wp-content'))) {
          v.logo = 'https://lh3.googleusercontent.com/d/1te8exntmfyNoH-qexhv3XuJoExG1cCdC';
          changed = true;
        }
      });
      if (changed) {
        localStorage.setItem('animadetails_vaults_db', JSON.stringify(parsed));
      }
      return parsed;
    } catch (e) {
      console.error('Error parsing stored vaults, using default preset', e);
    }
  }
  // Initialize with preset if not there
  localStorage.setItem('animadetails_vaults_db', JSON.stringify(PRESET_VAULTS));
  return PRESET_VAULTS;
}

export function saveVaults(vaults: BusinessVault[]) {
  localStorage.setItem('animadetails_vaults_db', JSON.stringify(vaults));
}

// Business management utilities
export function createNewVault(
  name: string, 
  owner: string, 
  user: string, 
  pass: string,
  businessType?: string,
  rnc?: string,
  location?: string,
  whatsapp?: string,
  email?: string
): BusinessVault {
  const list = getVaults();
  const id = `vault-${Date.now()}`;
  const newVault: BusinessVault = {
    id,
    name,
    owner,
    username: user.toLowerCase().trim(),
    passwordHash: pass,
    inventory: [],
    invoices: [],
    expenses: [],
    bankBalance: 10000, // starting RD$10,000 for convenience
    bankHistory: [
      { id: `h-${Date.now()}`, type: 'deposito', title: 'Fondo de Apertura de Vault', amount: 10000, date: new Date().toISOString().split('T')[0], balanceAfter: 10000 }
    ],
    businessType,
    rnc,
    location,
    whatsapp,
    email
  };
  list.push(newVault);
  saveVaults(list);
  return newVault;
}

export function deleteVault(id: string) {
  const list = getVaults();
  const filtered = list.filter(v => v.id !== id);
  saveVaults(filtered);
}

export function updateVaultInventory(vaultId: string, inventory: Product[]) {
  const list = getVaults();
  const index = list.findIndex(v => v.id === vaultId);
  if (index !== -1) {
    list[index].inventory = inventory;
    saveVaults(list);
  }
}

export function updateVaultLogo(vaultId: string, logoBase64: string) {
  const list = getVaults();
  const index = list.findIndex(v => v.id === vaultId);
  if (index !== -1) {
    list[index].logo = logoBase64;
    saveVaults(list);
  }
}

export function updateVaultExpenses(vaultId: string, expenses: VaultExpense[]) {
  const list = getVaults();
  const index = list.findIndex(v => v.id === vaultId);
  if (index !== -1) {
    list[index].expenses = expenses;
    saveVaults(list);
  }
}

export function resetVaultFinancials(vaultId: string) {
  const list = getVaults();
  const index = list.findIndex(v => v.id === vaultId);
  if (index !== -1) {
    const vault = list[index];
    vault.invoices = [];
    vault.expenses = [];
    vault.bankBalance = 10000;
    vault.bankHistory = [
      { id: `h-${Date.now()}`, type: 'deposito', title: 'Fondo de Apertura de Vault (Reinicio)', amount: 10000, date: new Date().toISOString().split('T')[0], balanceAfter: 10000 }
    ];
    list[index] = vault;
    saveVaults(list);
  }
}

export function addVaultInvoice(vaultId: string, invoice: Invoice) {
  const list = getVaults();
  const index = list.findIndex(v => v.id === vaultId);
  if (index !== -1) {
    const vault = list[index];
    
    // Deduct inventory items
    invoice.items.forEach(item => {
      const prodIndex = vault.inventory.findIndex(p => p.id === item.id);
      if (prodIndex !== -1) {
        vault.inventory[prodIndex].stock = Math.max(0, vault.inventory[prodIndex].stock - item.quantity);
      }
    });

    // Add invoice
    vault.invoices = [invoice, ...vault.invoices];

    // Adjust Bank Balance
    const oldBalance = vault.bankBalance;
    const newBalance = oldBalance + invoice.total;
    vault.bankBalance = newBalance;

    // Log Bank event
    const bankLog: BankEvent = {
      id: `h-inv-${Date.now()}`,
      type: 'venta',
      title: `Venta: ${invoice.invoiceNumber} -> ${invoice.customerName}`,
      amount: invoice.total,
      date: invoice.date,
      balanceAfter: newBalance
    };
    vault.bankHistory = [bankLog, ...vault.bankHistory];

    list[index] = vault;
    saveVaults(list);
  }
}

export function addVaultExpenseDirect(vaultId: string, expense: VaultExpense) {
  const list = getVaults();
  const index = list.findIndex(v => v.id === vaultId);
  if (index !== -1) {
    const vault = list[index];
    vault.expenses = [expense, ...vault.expenses];

    // Adjust Bank Balance
    const oldBalance = vault.bankBalance;
    const newBalance = oldBalance - expense.amount;
    vault.bankBalance = newBalance;

    // Log Bank event
    const bankLog: BankEvent = {
      id: `h-exp-${Date.now()}`,
      type: 'gasto',
      title: `Gasto: ${expense.name} (${expense.category})`,
      amount: expense.amount,
      date: expense.date,
      balanceAfter: newBalance
    };
    vault.bankHistory = [bankLog, ...vault.bankHistory];

    list[index] = vault;
    saveVaults(list);
  }
}

export function addVaultBankAdjustment(vaultId: string, type: 'deposito' | 'retiro', title: string, amount: number, date: string) {
  const list = getVaults();
  const index = list.findIndex(v => v.id === vaultId);
  if (index !== -1) {
    const vault = list[index];
    const oldBalance = vault.bankBalance;
    const computedAmt = type === 'deposito' ? amount : -amount;
    const newBalance = oldBalance + computedAmt;
    vault.bankBalance = newBalance;

    const bankLog: BankEvent = {
      id: `h-adj-${Date.now()}`,
      type,
      title: `Ajuste manual: ${title}`,
      amount,
      date,
      balanceAfter: newBalance
    };
    vault.bankHistory = [bankLog, ...vault.bankHistory];

    list[index] = vault;
    saveVaults(list);
  }
}

// Parses raw CSV text or comma-separated tables and returns Product records
export function parseCSVInventory(csvText: string): Omit<Product, 'id'>[] {
  const lines = csvText.split('\n');
  const products: Omit<Product, 'id'>[] = [];
  
  // Try to find headers or guess indices
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Split by comma or semicolon
    const cells = line.split(/[;,]/).map(c => c.replace(/^["']|["']$/g, '').trim());
    if (cells.length < 3) continue;

    // Skip helper text headers if found
    if (cells[0].toLowerCase().includes('nombre') || cells[0].toLowerCase().includes('sku') || cells[0].toLowerCase().includes('producto')) {
      continue;
    }

    // Attempt to convert
    const name = cells[0] || 'Producto sin nombre';
    const sku = cells[1] || `SKU-${Math.floor(Math.random() * 9000 + 1000)}`;
    const price = parseFloat(cells[2]) || 0;
    const cost = parseFloat(cells[3]) || 0;
    const stock = parseInt(cells[4], 10) || 0;
    const category = cells[5] || 'General';

    products.push({
      name,
      sku,
      price,
      cost,
      stock,
      category
    });
  }
  return products;
}

// Persist orders updates
export function updateVaultOrders(vaultId: string, freshOrders: VaultOrder[]) {
  const list = getVaults();
  const index = list.findIndex(v => v.id === vaultId);
  if (index !== -1) {
    list[index].orders = freshOrders;
    saveVaults(list);
  }
}
