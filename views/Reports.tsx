
import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  Cell
} from 'recharts';
import { FileText, Download, Calendar, TrendingUp, Package, PieChart } from 'lucide-react';
import { db } from '../db';
import { Sale, Tank } from '../types';

const Reports: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [tanks, setTanks] = useState<Tank[]>([]);
  const [startDate, setStartDate] = useState(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setSales(db.getSales());
    setTanks(db.getTanks());
  }, []);

  const filteredSales = sales.filter(s => {
    const saleDate = s.date.split('T')[0];
    return saleDate >= startDate && saleDate <= endDate;
  });

  const totalSalesVal = filteredSales.reduce((acc, s) => acc + s.totalPrice, 0);
  const totalProfitVal = filteredSales.reduce((acc, s) => acc + s.profit, 0);
  
  // Data for Sales Chart (Daily)
  const chartData = filteredSales.reduce((acc: any[], sale) => {
    const day = new Date(sale.date).toLocaleDateString('es-NI', { weekday: 'short' });
    const existing = acc.find(d => d.day === day);
    if (existing) {
      existing.monto += sale.totalPrice;
    } else {
      acc.push({ day, monto: sale.totalPrice });
    }
    return acc;
  }, []);

  // Inventory Health Data
  const inventoryValue = tanks.reduce((acc, t) => acc + (t.stock * t.purchasePrice), 0);
  const lowStockCount = tanks.filter(t => t.stock <= 5).length;

  const handleExport = (type: 'pdf' | 'excel') => {
    alert(`Exportando reporte de ${startDate} a ${endDate} en formato ${type.toUpperCase()}...`);
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Reportes de Negocio</h2>
          <p className="text-gray-500">Análisis detallado de ventas e inventario</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => handleExport('pdf')} className="bg-white border text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold hover:bg-gray-50"><Download size={18}/> PDF</button>
          <button onClick={() => handleExport('excel')} className="bg-white border text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold hover:bg-gray-50"><Download size={18}/> EXCEL</button>
        </div>
      </div>

      {/* Date Range Selector */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-4">
        <div className="flex items-center gap-2 text-gray-500"><Calendar size={18}/> <span className="text-sm font-semibold">Rango:</span></div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-gray-50 border rounded-lg px-3 py-2 text-sm" />
          <span className="text-gray-400">a</span>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-gray-50 border rounded-lg px-3 py-2 text-sm" />
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-400 text-xs font-bold uppercase mb-2">Ventas Periodo</p>
          <p className="text-2xl font-black text-blue-600">C$ {totalSalesVal.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-400 text-xs font-bold uppercase mb-2">Ganancia Periodo</p>
          <p className="text-2xl font-black text-green-600">C$ {totalProfitVal.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-400 text-xs font-bold uppercase mb-2">Valor Inventario</p>
          <p className="text-2xl font-black text-orange-600">C$ {inventoryValue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-400 text-xs font-bold uppercase mb-2">Bajo Stock</p>
          <p className={`text-2xl font-black ${lowStockCount > 0 ? 'text-red-600' : 'text-gray-400'}`}>{lowStockCount} items</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-800 flex items-center gap-2"><TrendingUp size={20} className="text-blue-600"/>Tendencia de Ventas (Semanal)</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis hide />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                <Bar dataKey="monto" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-800 flex items-center gap-2"><PieChart size={20} className="text-purple-600"/>Inventario por Marca</h3>
          </div>
          <div className="space-y-4">
            {tanks.map(t => (
              <div key={t.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700">{t.brand} {t.weight}{t.unit}</span>
                  <span className="text-gray-500">{t.stock} unid.</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${t.stock <= 5 ? 'bg-red-500' : 'bg-blue-500'}`} 
                    style={{width: `${Math.min(100, (t.stock / 50) * 100)}%`}}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Transaction Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b">
          <h3 className="font-bold text-gray-800">Detalle de Transacciones</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 font-semibold">
              <tr>
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Producto</th>
                <th className="px-6 py-4">Monto</th>
                <th className="px-6 py-4">Ganancia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredSales.map(sale => {
                const customer = db.getCustomers().find(c => c.id === sale.customerId);
                const tank = db.getTanks().find(t => t.id === sale.tankId);
                return (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(sale.date).toLocaleString('es-NI', {dateStyle: 'short', timeStyle: 'short'})}</td>
                    <td className="px-6 py-4 font-medium text-gray-800">{customer?.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{tank?.brand} {tank?.weight}{tank?.unit} x{sale.quantity}</td>
                    <td className="px-6 py-4 font-bold text-gray-900">C$ {sale.totalPrice}</td>
                    <td className="px-6 py-4 text-green-600 font-semibold">C$ {sale.profit}</td>
                  </tr>
                );
              })}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">No hay ventas en este rango de fechas.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
