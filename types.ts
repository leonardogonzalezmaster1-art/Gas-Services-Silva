
export interface AppSettings {
  appName: string;
  logoUrl: string;
  currency: string;
}

export interface Tank {
  id: string;
  brand: string;
  weight: number; // in lb
  unit: 'lb' | 'kg';
  stock: number;
  purchasePrice: number;
  salePrice: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
}

export interface Sale {
  id: string;
  customerId: string;
  tankId: string;
  quantity: number;
  totalPrice: number;
  profit: number;
  date: string; // ISO string
}

export interface DashboardStats {
  todaySales: number;
  todayProfit: number;
  totalStock: number;
}

/**
 * Interface representing a source code file, used for project generation and previews.
 */
export interface SourceFile {
  name: string;
  language: string;
  path: string;
  content: string;
}
