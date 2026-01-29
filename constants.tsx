
import React from 'react';
import { AppSettings, Tank, Customer } from './types';

export const INITIAL_SETTINGS: AppSettings = {
  appName: 'Silva',
  logoUrl: 'https://picsum.photos/id/1012/200/200', // Generic energy-related feel
  currency: 'C$',
};

export const INITIAL_TANKS: Tank[] = [
  { id: '1', brand: 'Tropigas', weight: 25, unit: 'lb', stock: 50, purchasePrice: 380, salePrice: 450 },
  { id: '2', brand: 'Z-Gas', weight: 10, unit: 'lb', stock: 20, purchasePrice: 150, salePrice: 180 },
  { id: '3', brand: 'Tropigas', weight: 100, unit: 'lb', stock: 10, purchasePrice: 1500, salePrice: 1800 },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Juan Pérez', phone: '8888-8888', address: 'Barrio Central, Managua' },
  { id: 'c2', name: 'María López', phone: '7777-7777', address: 'Costado Sur, León' },
];
