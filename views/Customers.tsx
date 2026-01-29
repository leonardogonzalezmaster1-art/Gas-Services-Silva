
import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Phone, MapPin, History, Trash2, Edit2, X } from 'lucide-react';
import { db } from '../db';
import { Customer, Sale } from '../types';

const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerHistory, setCustomerHistory] = useState<Sale[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = () => {
    setCustomers(db.getCustomers());
  };

  const handleOpenModal = (cust: Customer | null = null) => {
    if (cust) {
      setSelectedCustomer(cust);
      setFormData({ name: cust.name, phone: cust.phone, address: cust.address || '' });
    } else {
      setSelectedCustomer(null);
      setFormData({ name: '', phone: '', address: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const all = db.getCustomers();
    if (selectedCustomer) {
      const updated = all.map(c => c.id === selectedCustomer.id ? { ...c, ...formData } : c);
      db.saveCustomers(updated);
    } else {
      const newCust: Customer = {
        ...formData,
        id: 'cust-' + Date.now().toString()
      };
      db.saveCustomers([...all, newCust]);
    }
    setIsModalOpen(false);
    loadCustomers();
  };

  const handleViewHistory = (cust: Customer) => {
    const allSales = db.getSales();
    const history = allSales.filter(s => s.customerId === cust.id);
    setSelectedCustomer(cust);
    setCustomerHistory(history);
    setIsHistoryOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Eliminar cliente?')) {
      const updated = customers.filter(c => c.id !== id);
      db.saveCustomers(updated);
      loadCustomers();
    }
  };

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Cartera de Clientes</h2>
          <p className="text-gray-500">Gestión de contactos y recurrencia</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-purple-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-purple-700 transition-colors shadow-lg shadow-purple-200"
        >
          <Plus size={20} />
          <span>Nuevo Cliente</span>
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input 
          type="text"
          placeholder="Buscar cliente por nombre o teléfono..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(cust => (
          <div key={cust.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50 hover:shadow-md transition-shadow group">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                <Users size={24} />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleOpenModal(cust)} className="p-2 text-gray-400 hover:text-blue-600"><Edit2 size={16}/></button>
                <button onClick={() => handleDelete(cust.id)} className="p-2 text-gray-400 hover:text-red-600"><Trash2 size={16}/></button>
              </div>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">{cust.name}</h3>
            <div className="space-y-2 text-sm text-gray-500 mb-6">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-gray-400" />
                <span>{cust.phone}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-gray-400 mt-1 shrink-0" />
                <span>{cust.address || 'Sin dirección registrada'}</span>
              </div>
            </div>
            <button 
              onClick={() => handleViewHistory(cust)}
              className="w-full py-2 bg-gray-50 text-gray-600 font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors"
            >
              <History size={16} />
              Historial de Compras
            </button>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-400">
            No se encontraron clientes que coincidan con la búsqueda.
          </div>
        )}
      </div>

      {/* Modal CRUD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">
                {selectedCustomer ? 'Actualizar Cliente' : 'Registrar Cliente'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre Completo</label>
                <input 
                  type="text"
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Teléfono</label>
                <input 
                  type="text"
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Dirección (Opcional)</label>
                <textarea 
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
                  rows={3}
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
            </div>
            <div className="p-6 border-t flex gap-3">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 border rounded-xl font-semibold">Cancelar</button>
              <button onClick={handleSave} className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 shadow-lg shadow-purple-200">Guardar</button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {isHistoryOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col">
            <div className="p-6 bg-purple-600 text-white flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold">{selectedCustomer.name}</h3>
                <p className="text-purple-100 text-sm">Historial de Transacciones</p>
              </div>
              <button onClick={() => setIsHistoryOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {customerHistory.length > 0 ? (
                <div className="space-y-4">
                  {customerHistory.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(sale => {
                    const tank = db.getTanks().find(t => t.id === sale.tankId);
                    return (
                      <div key={sale.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-gray-800">{tank?.brand} {tank?.weight}{tank?.unit}</p>
                          <p className="text-xs text-gray-500">{new Date(sale.date).toLocaleString('es-NI')}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">C$ {sale.totalPrice}</p>
                          <p className="text-xs text-gray-500">Cant: {sale.quantity}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <p>Este cliente no tiene compras registradas aún.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
