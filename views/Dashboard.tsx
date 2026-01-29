
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  DollarSign, 
  Package, 
  PlusCircle, 
  Users, 
  FileText 
} from 'lucide-react';
import { db } from '../db';
import { DashboardStats, Sale, Tank } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    todaySales: 0,
    todayProfit: 0,
    totalStock: 0
  });

  useEffect(() => {
    const sales = db.getSales();
    const tanks = db.getTanks();
    const today = new Date().toISOString().split('T')[0];

    const todayEntries = sales.filter(s => s.date.startsWith(today));
    
    setStats({
      todaySales: todayEntries.reduce((acc, s) => acc + s.totalPrice, 0),
      todayProfit: todayEntries.reduce((acc, s) => acc + s.profit, 0),
      totalStock: tanks.reduce((acc, t) => acc + t.stock, 0)
    });
  }, []);

  const QuickAction = ({ icon: Icon, label, color, onClick }: any) => (
    <button 
      onClick={onClick}
      className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 transition-all group"
    >
      <div className={`p-4 rounded-xl ${color} text-white mb-3 group-hover:scale-110 transition-transform`}>
        <Icon size={24} />
      </div>
      <span className="font-semibold text-gray-700 text-sm">{label}</span>
    </button>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">¡Hola de nuevo!</h2>
          <p className="text-gray-500">Resumen de operaciones para hoy</p>
        </div>
        <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-100 flex items-center gap-2 text-blue-700 font-medium">
          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
          Sistema Activo
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-blue-600">
          <div className="flex items-center gap-4 mb-2 text-blue-600">
            <TrendingUp size={20} />
            <span className="text-sm font-semibold uppercase tracking-wider">Ventas de hoy</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">C$ {stats.todaySales.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-green-600">
          <div className="flex items-center gap-4 mb-2 text-green-600">
            <DollarSign size={20} />
            <span className="text-sm font-semibold uppercase tracking-wider">Ganancias de hoy</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">C$ {stats.todayProfit.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-orange-600">
          <div className="flex items-center gap-4 mb-2 text-orange-600">
            <Package size={20} />
            <span className="text-sm font-semibold uppercase tracking-wider">Stock Total</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.totalStock} <span className="text-sm font-normal text-gray-500">unid.</span></p>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4">Accesos Rápidos</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          <QuickAction 
            icon={PlusCircle} 
            label="Nueva Venta" 
            color="bg-blue-600" 
            onClick={() => navigate('/sales')} 
          />
          <QuickAction 
            icon={Package} 
            label="Inventario" 
            color="bg-orange-500" 
            onClick={() => navigate('/inventory')} 
          />
          <QuickAction 
            icon={Users} 
            label="Clientes" 
            color="bg-purple-600" 
            onClick={() => navigate('/customers')} 
          />
          <QuickAction 
            icon={FileText} 
            label="Reportes" 
            color="bg-indigo-600" 
            onClick={() => navigate('/reports')} 
          />
          <QuickAction 
            icon={FileText} 
            label="Ajustes" 
            color="bg-gray-700" 
            onClick={() => navigate('/settings')} 
          />
        </div>
      </div>
      
      {/* Alert for Low Stock (Demo logic) */}
      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl flex items-start gap-4">
        <div className="bg-yellow-100 p-2 rounded-lg text-yellow-700">
          <Package size={20} />
        </div>
        <div>
          <h4 className="font-bold text-yellow-800">Revisión de Inventario</h4>
          <p className="text-sm text-yellow-700">
            Recuerda revisar los niveles de Tropigas 25lb. Hay menos de 10 unidades en stock.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
