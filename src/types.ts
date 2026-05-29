export interface Project {
  id: string;
  name: string;
  budget: number;
  date: string;
}

export interface Expense {
  id: string;
  name: string;
  amount: number;
  date: string;
  category: 'Materiales De Producción' | 'Proveedores Externos' | 'Envíos y Logística' | 'Herramientas' | 'Gastos Fijos';
  receipt_url?: string;
  projectId?: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  message: string;
  status: 'Nuevo' | 'Leído' | 'Archivado';
  createdAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
}

export interface SiteConfig {
  logoName: string;
  logoUrl?: string;
  heroTitle: string;
  heroSub: string;
  heroCta: string;
  aboutText: string;
  aboutPhilosophy: string;
  accentColor: string; // Tailwind class-friendly color name or hex
  theme: 'elegant' | 'modern' | 'warm' | 'dark';
  fontFamily?: string;
  headingFontFamily?: string;
  fontWeight?: string;
  headingWeight?: string;
  boldAllText?: boolean;
  driveFolderUrl?: string;
  services: {
    title: string;
    description: string;
    items: string[];
  }[];
  portfolio: PortfolioItem[];
  slideshow?: {
    id: string;
    title: string;
    imageUrl: string;
    description?: string;
  }[];
  textStyles?: {
    [key: string]: {
      text?: string;
      fontFamily?: string;
      fontSize?: string;
      color?: string;
      fontWeight?: string;
    };
  };
}
