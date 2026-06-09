import { createClient } from '@supabase/supabase-js';
import { SiteConfig, Expense, Project, ContactSubmission } from '../types';

// Read Supabase environment variables safely
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Lazy initialization of Supabase client to prevent application crash
let supabase: any = null;
if (isSupabaseConfigured) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
  } catch (error) {
    console.error('Error initializing Supabase client:', error);
  }
}

// Preloaded mock data for AnimaDetails
const DEFAULT_SITE_CONFIG: SiteConfig = {
  logoName: "AnimaDetails",
  logoUrl: "https://lh3.googleusercontent.com/d/1te8exntmfyNoH-qexhv3XuJoExG1cCdC",
  heroTitle: "Artículos Personalizados & Detalles Finos",
  heroSub: "Creamos belleza tangible para tu día a día, marcas sofisticadas y regalos corporativos a través de impresiones delicadas, agendas finas, etiquetas, tazas, termos y más.",
  heroCta: "Cotizar Artículos",
  aboutText: "AnimaDetails nació con la pasión de cuidar cada detalle del diseño de artículos cotidianos. Creemos que una agenda premium, un termo grabado o una bolsa de lona ecológica no son solo objetos: son extensiones de tu estilo.",
  aboutPhilosophy: "Nuestro enfoque combina la elegancia artesanal y tecnologías de impresión de última gama. Retiramos la producción masiva genérica para dar espacio a la personalización de alta costura gráfica.",
  accentColor: "rose-600",
  theme: "elegant",
  fontFamily: "inter",
  headingFontFamily: "playfair",
  fontWeight: "normal",
  headingWeight: "medium",
  boldAllText: false,
  driveFolderUrl: "",
  services: [
    {
      title: "Artículos de Uso Diario",
      description: "Agendas con encuadernación de lujo, T-shirts premium con estampación de alta definición y bolsas eco-totes personalizadas con tipografías curadas para tu estilo.",
      items: ["Agendas y Cuadernos", "T-shirts Técnicos", "Bolsas & Tote Bags"]
    },
    {
      title: "Bebidas & Vasos",
      description: "Tazas de cerámica fina, vasos de cristal glaseados y termos térmicos de acero inoxidable grabados o impresos con acabados metálicos sofisticados.",
      items: ["Tazas Grabadas", "Vasos Glaseados y Copas", "Termos Térmicos de Lujo"]
    },
    {
      title: "Impresiones & Etiquetas",
      description: "Impresiones comerciales artísticas de alta definición y etiquetas resistentes al agua perfectas para dar un sellado premium a tus empaques de marca.",
      items: ["Impresiones de Alta Gama", "Etiquetas e Identificadores", "Papelería de correspondencia"]
    }
  ],
  portfolio: [
    {
      id: "port-1",
      title: "Agendas de Encuadernación Artesanal con Hilos de Oro",
      category: "Artículos de Uso Diario",
      imageUrl: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=600&auto=format&fit=crop"
    },
    {
      id: "port-2",
      title: "Termos Térmicos Doble Pared Grabados con Rayo Láser",
      category: "Bebidas & Vasos",
      imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=600&auto=format&fit=crop"
    },
    {
      id: "port-3",
      title: "Etiquetas Florales Troqueladas para Perfumes y Cremas",
      category: "Impresiones & Etiquetas",
      imageUrl: "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=600&auto=format&fit=crop"
    },
    {
      id: "port-4",
      title: "Tazas de Cerámica Negra Satinada",
      category: "Bebidas & Vasos",
      imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop"
    },
    {
      id: "port-5",
      title: "T-shirts Impresos en Colores Pasteles Orgánicos",
      category: "Artículos de Uso Diario",
      imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=600&auto=format&fit=crop"
    },
    {
      id: "port-6",
      title: "Tote Bags con Serigrafía Metalizada de Temporada",
      category: "Artículos de Uso Diario",
      imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=600&auto=format&fit=crop"
    }
  ],
  slideshow: [
    {
      id: "slide-1",
      title: "Impresiones",
      imageUrl: "https://images.unsplash.com/photo-1561070791-26c113006238?q=80&w=800&auto=format&fit=crop",
      description: "Papeles importados, texturas finas y acabados especiales para tus diseños más artísticos."
    },
    {
      id: "slide-2",
      title: "Agendas",
      imageUrl: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=800&auto=format&fit=crop",
      description: "Planeadores y libretas premium hechos a mano con grabado personalizado en cubierta."
    },
    {
      id: "slide-3",
      title: "Etiquetas",
      imageUrl: "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=800&auto=format&fit=crop",
      description: "Stickers premium resistentes al agua y etiquetas troqueladas para elevar el empaque de tu marca."
    },
    {
      id: "slide-4",
      title: "Tazas",
      imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop",
      description: "Mugs con diseños curados, tipografías finas y detalles en oro perfectos para regalar."
    },
    {
      id: "slide-5",
      title: "T-shirts",
      imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=800&auto=format&fit=crop",
      description: "Moda y comodidad unidas con impresiones duraderas de alta fidelidad."
    },
    {
      id: "slide-6",
      title: "Vasos",
      imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=800&auto=format&fit=crop",
      description: "Cristalería personalizada con técnicas de grabado de última generación."
    },
    {
      id: "slide-7",
      title: "Termos",
      imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=800&auto=format&fit=crop",
      description: "Termos de acero inoxidable de doble pared que mantienen la temperatura con elegancia sofisticada."
    },
    {
      id: "slide-8",
      title: "Bolsas",
      imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop",
      description: "Eco-tote bags de lona gruesa y costuras reforzadas listas para acompañar tu marca."
    }
  ]
};

const DEFAULT_PROJECTS: Project[] = [
  { id: "proj-1", name: "Boda Maria & Carlos", budget: 45000, date: "2026-06-15" },
  { id: "proj-2", name: "Cumpleaños Infantil Sirena", budget: 18000, date: "2026-05-30" },
  { id: "proj-3", name: "Lanzamiento Marca Natura", budget: 60000, date: "2026-07-05" },
  { id: "proj-4", name: "Empaques Corporativos Navidad", budget: 120000, date: "2026-11-20" }
];

const DEFAULT_EXPENSES: Expense[] = [
  {
    id: "exp-1",
    name: "Papeles Premium de Algodón y Sobres",
    amount: 8500,
    date: "2026-05-10",
    category: "Materiales De Producción",
    projectId: "proj-1"
  },
  {
    id: "exp-2",
    name: "Contratación de Florista - Rosas Blancas",
    amount: 15000,
    date: "2026-05-18",
    category: "Proveedores Externos",
    projectId: "proj-1"
  },
  {
    id: "exp-3",
    name: "Estructuras de Globos y Helio",
    amount: 6200,
    date: "2026-05-20",
    category: "Materiales De Producción",
    projectId: "proj-2"
  },
  {
    id: "exp-4",
    name: "Envío Urgente de Mercancía Sto Dgo - Santiago",
    amount: 1200,
    date: "2026-05-22",
    category: "Envíos y Logística",
    projectId: "proj-3"
  },
  {
    id: "exp-5",
    name: "Suscripción Canva Pro e Illustrator",
    amount: 1850,
    date: "2026-05-01",
    category: "Gastos Fijos"
  },
  {
    id: "exp-6",
    name: "Destornillador eléctrico y tijeras alemanas",
    amount: 3400,
    date: "2026-05-14",
    category: "Herramientas"
  }
];

const DEFAULT_CONTACTS: ContactSubmission[] = [
  {
    id: "c-1",
    name: "Laura Jiménez",
    email: "laura.j@gmail.com",
    phone: "809-555-1234",
    service: "Diseño & Papelería para Eventos",
    date: "2026-08-12",
    message: "Hola, me gustaría cotizar 150 invitaciones personalizadas con lacre de cera para mi boda.",
    status: "Nuevo",
    createdAt: "2026-05-22T14:30:00Z"
  },
  {
    id: "c-2",
    name: "Manuel Ortega",
    email: "m.ortega@naturabrands.com",
    phone: "829-444-5678",
    service: "Soluciones Corporativas & Branding",
    date: "2026-07-05",
    message: "Cotización para 300 cajas de empaques corporativos impresos en serigrafía blanca.",
    status: "Leído",
    createdAt: "2026-05-21T09:15:00Z"
  }
];

// Helper to interact with LocalStorage
const getLocalStorageItem = <T>(key: string, defaultValue: T): T => {
  const stored = localStorage.getItem(key);
  if (!stored) return defaultValue;
  try {
    return JSON.parse(stored) as T;
  } catch {
    return defaultValue;
  }
};

const setLocalStorageItem = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

// INITIALIZE LocalStorage default data if key doesn't exist
const existingConfig = localStorage.getItem('animadetails_site_config');
if (!existingConfig) {
  setLocalStorageItem('animadetails_site_config', DEFAULT_SITE_CONFIG);
} else {
  try {
    const parsed = JSON.parse(existingConfig);
    if (!parsed.logoUrl || parsed.logoUrl.includes('wp-content') || parsed.logoUrl.includes('animadetails.com')) {
      parsed.logoUrl = "https://lh3.googleusercontent.com/d/1te8exntmfyNoH-qexhv3XuJoExG1cCdC";
      setLocalStorageItem('animadetails_site_config', parsed);
    }
  } catch (e) {
    // disregard
  }
}
if (!localStorage.getItem('animadetails_projects')) {
  setLocalStorageItem('animadetails_projects', DEFAULT_PROJECTS);
}
if (!localStorage.getItem('animadetails_expenses')) {
  setLocalStorageItem('animadetails_expenses', DEFAULT_EXPENSES);
}
if (!localStorage.getItem('animadetails_contacts')) {
  setLocalStorageItem('animadetails_contacts', DEFAULT_CONTACTS);
}

// SQL schema info for user to copy/paste in Supabase
export const SQL_SCHEMA_INSTRUCTIONS = `
-- EJECUTA ESTA CONSULTA EN EL CONSOLA SQL DE SUPABASE PARA CREAR LAS TABLAS

-- 1. Tabla de configuración de la web
CREATE TABLE IF NOT EXISTS animadetails_site_config (
  id VARCHAR(50) PRIMARY KEY DEFAULT 'main',
  logo_name TEXT NOT NULL,
  hero_title TEXT NOT NULL,
  hero_sub TEXT NOT NULL,
  hero_cta TEXT NOT NULL,
  about_text TEXT NOT NULL,
  about_philosophy TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  theme TEXT NOT NULL,
  services JSONB NOT NULL,
  portfolio JSONB NOT NULL
);

-- Inserta la configuración inicial
INSERT INTO animadetails_site_config (id, logo_name, hero_title, hero_sub, hero_cta, about_text, about_philosophy, accent_color, theme, services, portfolio)
VALUES (
  'main',
  'AnimaDetails',
  'Transformamos tus ideas en momentos visuales inolvidables',
  'Artículos exclusivos grabados y personalizados para tu día a día, marcas distinguidas y regalos de alta costura corporativa.',
  'Cotizar Artículos',
  'AnimaDetails nació con la pasión de cuidar cada detalle...',
  'Nuestro enfoque combina la elegancia artesanal...',
  'rose-600',
  'elegant',
  '[]'::jsonb,
  '[]'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 2. Tabla de proyectos presupuestados
CREATE TABLE IF NOT EXISTS animadetails_projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  budget NUMERIC NOT NULL,
  date TEXT NOT NULL
);

-- 3. Tabla de gastos
CREATE TABLE IF NOT EXISTS animadetails_expenses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  date TEXT NOT NULL,
  category TEXT NOT NULL,
  receipt_url TEXT,
  project_id TEXT REFERENCES animadetails_projects(id) ON DELETE SET NULL
);

-- 4. Tabla de cotizaciones de contacto
CREATE TABLE IF NOT EXISTS animadetails_contacts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  service TEXT NOT NULL,
  date TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabla multi-negocios Anima Business Suite (Vaults)
CREATE TABLE IF NOT EXISTS animadetails_vaults (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  owner TEXT NOT NULL,
  username TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  inventory JSONB NOT NULL DEFAULT '[]'::jsonb,
  invoices JSONB NOT NULL DEFAULT '[]'::jsonb,
  expenses JSONB NOT NULL DEFAULT '[]'::jsonb,
  bank_balance NUMERIC NOT NULL DEFAULT 10000,
  bank_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  logo TEXT,
  business_type TEXT,
  rnc TEXT,
  location TEXT,
  whatsapp TEXT,
  email TEXT,
  orders JSONB NOT NULL DEFAULT '[]'::jsonb
);
`;

// API EXPORTS WITH FALLBACK WRAPPERS
export const api = {
  // IMAGE AND FILE UPLOADS
  async uploadImage(file: File): Promise<string> {
    if (isSupabaseConfigured && supabase) {
      try {
        const fileExt = file.name.split('.').pop() || 'png';
        const fileName = `${Math.random().toString(36).slice(2, 10)}-${Date.now()}.${fileExt}`;
        const filePath = `uploads/${fileName}`;

        // Attempt upload to 'animadetails' bucket
        const { data, error } = await supabase.storage
          .from('animadetails')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (!error && data) {
          const { data: publicData } = supabase.storage
            .from('animadetails')
            .getPublicUrl(filePath);
          if (publicData?.publicUrl) {
            return publicData.publicUrl;
          }
        } else {
          console.warn('Storage upload warning, using base64 fallback:', error);
        }
      } catch (err) {
        console.error('Error uploading image to Supabase:', err);
      }
    }

    // fallback to converting to base64 so that it continues to work robustly
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  },

  // CONFIGURATION
  async getSiteConfig(): Promise<SiteConfig> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('animadetails_site_config')
          .select('*')
          .eq('id', 'main')
          .single();

        if (error) throw error;
        if (data) {
          return {
            logoName: data.logo_name,
            logoUrl: data.logo_url || data.logoUrl,
            heroTitle: data.hero_title,
            heroSub: data.hero_sub,
            heroCta: data.hero_cta,
            aboutText: data.about_text,
            aboutPhilosophy: data.about_philosophy,
            accentColor: data.accent_color,
            theme: data.theme,
            fontFamily: data.font_family || data.fontFamily || 'inter',
            headingFontFamily: data.heading_font_family || data.headingFontFamily || 'playfair',
            fontWeight: data.font_weight || data.fontWeight || 'normal',
            headingWeight: data.heading_weight || data.headingWeight || 'medium',
            boldAllText: data.bold_all_text ?? data.boldAllText ?? false,
            driveFolderUrl: data.drive_folder_url || data.driveFolderUrl || '',
            services: typeof data.services === 'string' ? JSON.parse(data.services) : data.services,
            portfolio: typeof data.portfolio === 'string' ? JSON.parse(data.portfolio) : data.portfolio,
            slideshow: typeof data.slideshow === 'string' ? JSON.parse(data.slideshow) : (data.slideshow || data.slideshow),
          };
        }
      } catch (e) {
        console.warn('Syncing with local storage instead due to:', e);
      }
    }
    return getLocalStorageItem<SiteConfig>('animadetails_site_config', DEFAULT_SITE_CONFIG);
  },

  async saveSiteConfig(config: SiteConfig): Promise<SiteConfig> {
    setLocalStorageItem('animadetails_site_config', config);

    if (isSupabaseConfigured && supabase) {
      try {
        const payload: any = {
          id: 'main',
          logo_name: config.logoName,
          logo_url: config.logoUrl,
          hero_title: config.heroTitle,
          hero_sub: config.heroSub,
          hero_cta: config.heroCta,
          about_text: config.aboutText,
          about_philosophy: config.aboutPhilosophy,
          accent_color: config.accentColor,
          theme: config.theme,
          font_family: config.fontFamily || 'inter',
          heading_font_family: config.headingFontFamily || 'playfair',
          font_weight: config.fontWeight || 'normal',
          heading_weight: config.headingWeight || 'medium',
          bold_all_text: config.boldAllText || false,
          services: config.services,
          portfolio: config.portfolio,
          slideshow: config.slideshow
        };

        try {
          const { error } = await supabase
            .from('animadetails_site_config')
            .upsert({
              ...payload,
              drive_folder_url: config.driveFolderUrl || ""
            });
          if (error) throw error;
        } catch (dbErr) {
          console.warn('Saving with drive_folder_url field failed, retrying fallback without column:', dbErr);
          // If first attempt failed (e.g. column missing on Supabase table yet), save without that column
          const { error } = await supabase
            .from('animadetails_site_config')
            .upsert(payload);
          if (error) throw error;
        }
      } catch (e) {
        console.error('Error saving site config to Supabase:', e);
      }
    }
    return config;
  },

  // PROJECTS
  async getProjects(): Promise<Project[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('animadetails_projects')
          .select('*')
          .order('date', { ascending: false });

        if (error) throw error;
        if (data) {
          return data.map((d: any) => ({
            id: d.id,
            name: d.name,
            budget: Number(d.budget),
            date: d.date
          }));
        }
      } catch (e) {
        console.warn('Error reading projects from Supabase, returning local state:', e);
      }
    }
    return getLocalStorageItem<Project[]>('animadetails_projects', DEFAULT_PROJECTS);
  },

  async addProject(project: Project): Promise<Project> {
    const list = getLocalStorageItem<Project[]>('animadetails_projects', DEFAULT_PROJECTS);
    const updated = [project, ...list];
    setLocalStorageItem('animadetails_projects', updated);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('animadetails_projects')
          .insert({
            id: project.id,
            name: project.name,
            budget: project.budget,
            date: project.date
          });
        if (error) throw error;
      } catch (e) {
        console.error('Error insert project in Supabase:', e);
      }
    }
    return project;
  },

  async deleteProject(id: string): Promise<boolean> {
    const list = getLocalStorageItem<Project[]>('animadetails_projects', DEFAULT_PROJECTS);
    const updated = list.filter(p => p.id !== id);
    setLocalStorageItem('animadetails_projects', updated);

    // Also free up expenses project filter
    const expenses = getLocalStorageItem<Expense[]>('animadetails_expenses', DEFAULT_EXPENSES);
    const updatedExpenses = expenses.map(e => e.projectId === id ? { ...e, projectId: undefined } : e);
    setLocalStorageItem('animadetails_expenses', updatedExpenses);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('animadetails_projects')
          .delete()
          .eq('id', id);
        if (error) throw error;
      } catch (e) {
        console.error('Error deleting project in Supabase:', e);
      }
    }
    return true;
  },

  // EXPENSES
  async getExpenses(): Promise<Expense[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('animadetails_expenses')
          .select('*')
          .order('date', { ascending: false });

        if (error) throw error;
        if (data) {
          return data.map((d: any) => ({
            id: d.id,
            name: d.name,
            amount: Number(d.amount),
            date: d.date,
            category: d.category,
            receipt_url: d.receipt_url,
            projectId: d.project_id
          }));
        }
      } catch (e) {
        console.warn('Error reading expenses from Supabase, returning local state:', e);
      }
    }
    return getLocalStorageItem<Expense[]>('animadetails_expenses', DEFAULT_EXPENSES);
  },

  async addExpense(expense: Expense): Promise<Expense> {
    const list = getLocalStorageItem<Expense[]>('animadetails_expenses', DEFAULT_EXPENSES);
    const updated = [expense, ...list];
    setLocalStorageItem('animadetails_expenses', updated);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('animadetails_expenses')
          .insert({
            id: expense.id,
            name: expense.name,
            amount: expense.amount,
            date: expense.date,
            category: expense.category,
            receipt_url: expense.receipt_url,
            project_id: expense.projectId
          });
        if (error) throw error;
      } catch (e) {
        console.error('Error inserting expense in Supabase:', e);
      }
    }
    return expense;
  },

  async deleteExpense(id: string): Promise<boolean> {
    const list = getLocalStorageItem<Expense[]>('animadetails_expenses', DEFAULT_EXPENSES);
    const updated = list.filter(e => e.id !== id);
    setLocalStorageItem('animadetails_expenses', updated);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('animadetails_expenses')
          .delete()
          .eq('id', id);
        if (error) throw error;
      } catch (e) {
        console.error('Error deleting expense in Supabase:', e);
      }
    }
    return true;
  },

  // CONTACT SUBMISSIONS
  async getContactSubmissions(): Promise<ContactSubmission[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('animadetails_contacts')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (data) {
          return data.map((d: any) => ({
            id: d.id,
            name: d.name,
            email: d.email,
            phone: d.phone,
            service: d.service,
            date: d.date,
            message: d.message,
            status: d.status,
            createdAt: d.created_at
          }));
        }
      } catch (e) {
        console.warn('Error reading contacts from Supabase, returning local state:', e);
      }
    }
    return getLocalStorageItem<ContactSubmission[]>('animadetails_contacts', DEFAULT_CONTACTS);
  },

  async addContactSubmission(submission: ContactSubmission): Promise<ContactSubmission> {
    const list = getLocalStorageItem<ContactSubmission[]>('animadetails_contacts', DEFAULT_CONTACTS);
    const updated = [submission, ...list];
    setLocalStorageItem('animadetails_contacts', updated);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('animadetails_contacts')
          .insert({
            id: submission.id,
            name: submission.name,
            email: submission.email,
            phone: submission.phone,
            service: submission.service,
            date: submission.date,
            message: submission.message,
            status: submission.status,
            created_at: submission.createdAt
          });
        if (error) throw error;
      } catch (e) {
        console.error('Error inserting submission in Supabase:', e);
      }
    }
    return submission;
  },

  async updateContactStatus(id: string, status: 'Nuevo' | 'Leído' | 'Archivado'): Promise<boolean> {
    const list = getLocalStorageItem<ContactSubmission[]>('animadetails_contacts', DEFAULT_CONTACTS);
    const updated = list.map(c => c.id === id ? { ...c, status } : c);
    setLocalStorageItem('animadetails_contacts', updated);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('animadetails_contacts')
          .update({ status })
          .eq('id', id);
        if (error) throw error;
      } catch (e) {
        console.error('Error updating contacts in Supabase:', e);
      }
    }
    return true;
  },

  async deleteContactSubmission(id: string): Promise<boolean> {
    const list = getLocalStorageItem<ContactSubmission[]>('animadetails_contacts', DEFAULT_CONTACTS);
    const updated = list.filter(c => c.id !== id);
    setLocalStorageItem('animadetails_contacts', updated);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('animadetails_contacts')
          .delete()
          .eq('id', id);
        if (error) throw error;
      } catch (e) {
        console.error('Error deleting contact from Supabase:', e);
      }
    }
    return true;
  },

  async saveVaults(vaults: any[]): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      try {
        // Try relational table upsert per vault
        for (const vault of vaults) {
          const payload = {
            id: vault.id,
            name: vault.name,
            owner: vault.owner,
            username: vault.username,
            password_hash: vault.passwordHash,
            inventory: vault.inventory || [],
            invoices: vault.invoices || [],
            expenses: vault.expenses || [],
            bank_balance: vault.bankBalance,
            bank_history: vault.bankHistory || [],
            logo: vault.logo || null,
            business_type: vault.businessType || null,
            rnc: vault.rnc || null,
            location: vault.location || null,
            whatsapp: vault.whatsapp || null,
            email: vault.email || null,
            orders: vault.orders || []
          };
          try {
            await supabase
              .from('animadetails_vaults')
              .upsert(payload);
          } catch (e) {
            // fail silently, we will backup to unified row anyway
          }
        }

        // Always write to backup row in site_config to guarantee durability
        await supabase
          .from('animadetails_site_config')
          .upsert({
            id: 'vaults_backup',
            logo_name: 'Backup',
            hero_title: 'Backup',
            hero_sub: 'Backup',
            hero_cta: 'Backup',
            about_text: 'Backup',
            about_philosophy: 'Backup',
            accent_color: 'Backup',
            theme: 'Backup',
            services: [],
            portfolio: vaults // serializes automatically
          });
      } catch (err) {
        console.error('Error in saveVaults Supabase:', err);
      }
    }
    return true;
  },

  async getVaults(): Promise<any[]> {
    if (isSupabaseConfigured && supabase) {
      // Try relational table query
      try {
        const { data, error } = await supabase
          .from('animadetails_vaults')
          .select('*');
        if (!error && data && data.length > 0) {
          return data.map((d: any) => ({
            id: d.id,
            name: d.name,
            owner: d.owner,
            username: d.username,
            passwordHash: d.password_hash || d.passwordHash,
            inventory: typeof d.inventory === 'string' ? JSON.parse(d.inventory) : (d.inventory || []),
            invoices: typeof d.invoices === 'string' ? JSON.parse(d.invoices) : (d.invoices || []),
            expenses: typeof d.expenses === 'string' ? JSON.parse(d.expenses) : (d.expenses || []),
            bankBalance: Number(d.bank_balance ?? d.bankBalance ?? 10000),
            bankHistory: typeof d.bank_history === 'string' ? JSON.parse(d.bank_history) : (d.bank_history || []),
            logo: d.logo,
            businessType: d.business_type || d.businessType,
            rnc: d.rnc,
            location: d.location,
            whatsapp: d.whatsapp,
            email: d.email,
            orders: typeof d.orders === 'string' ? JSON.parse(d.orders) : (d.orders || [])
          }));
        }
      } catch (e) {
        // fail silently and fallback to unified row
      }

      // Fetch from backup row
      try {
        const { data, error } = await supabase
          .from('animadetails_site_config')
          .select('*')
          .eq('id', 'vaults_backup')
          .single();
        if (!error && data && data.portfolio) {
          const list = typeof data.portfolio === 'string' ? JSON.parse(data.portfolio) : data.portfolio;
          if (Array.isArray(list)) return list;
        }
      } catch (e) {
        // fail silently and return local
      }
    }
    const local = localStorage.getItem('animadetails_vaults_db');
    if (local) {
      try {
        return JSON.parse(local);
      } catch {
        // ignore
      }
    }
    return [];
  }
};
