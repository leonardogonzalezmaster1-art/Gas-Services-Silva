
import { AppSettings, Tank, Customer, Sale } from './types';
import { INITIAL_SETTINGS, INITIAL_TANKS, INITIAL_CUSTOMERS } from './constants';

const KEYS = {
  SETTINGS: 'silva_settings',
  TANKS: 'silva_tanks',
  CUSTOMERS: 'silva_customers',
  SALES: 'silva_sales',
};

export const db = {
  getSettings: (): AppSettings => {
    const data = localStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : INITIAL_SETTINGS;
  },
  saveSettings: (settings: AppSettings) => {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  getTanks: (): Tank[] => {
    const data = localStorage.getItem(KEYS.TANKS);
    return data ? JSON.parse(data) : INITIAL_TANKS;
  },
  saveTanks: (tanks: Tank[]) => {
    localStorage.setItem(KEYS.TANKS, JSON.stringify(tanks));
  },

  getCustomers: (): Customer[] => {
    const data = localStorage.getItem(KEYS.CUSTOMERS);
    return data ? JSON.parse(data) : INITIAL_CUSTOMERS;
  },
  saveCustomers: (customers: Customer[]) => {
    localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));
  },

  getSales: (): Sale[] => {
    const data = localStorage.getItem(KEYS.SALES);
    return data ? JSON.parse(data) : [];
  },
  saveSales: (sales: Sale[]) => {
    localStorage.setItem(KEYS.SALES, JSON.stringify(sales));
  },

  addSale: (sale: Sale) => {
    const sales = db.getSales();
    const tanks = db.getTanks();
    
    // Update stock
    const updatedTanks = tanks.map(t => {
      if (t.id === sale.tankId) {
        return { ...t, stock: t.stock - sale.quantity };
      }
      return t;
    });
    
    db.saveTanks(updatedTanks);
    db.saveSales([...sales, sale]);
  }
};
