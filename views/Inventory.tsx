
import React, { useState, useEffect } from 'react';
/* Added missing 'X' import from lucide-react */
import { Package, Plus, Search, Edit2, Trash2, AlertCircle, X } from 'lucide-react';
import { db } from '../db';
import { Tank } from '../types';

const Inventory: React.FC = () => {
  const [tanks, setTanks] = useState<Tank[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTank, setEditingTank] = useState<Tank | null>(null);

  // Form State
  // Correctly type formData to ensure 'unit' property is 'lb' | 'kg' instead of string
  const [formData, setFormData] = useState<{
    brand: string;
    weight: number;
    unit: 'lb' | 'kg';
    stock: number;
    purchasePrice: number;
    salePrice: number;
  }>({
    brand: '',
    weight: 25,
    unit: 'lb',
    stock: 0,
    purchasePrice: 0,
    salePrice: 0
  });

  useEffect(() => {
    loadTanks();
  }, []);

  const loadTanks = () => {
    setTanks(db.getTanks());
  };

  const handleOpenModal = (tank: Tank | null = null) => {
    if (tank) {
      setEditingTank(tank);
      setFormData({
        brand: tank.brand,
        weight: tank.weight,
        unit: tank.unit,
        stock: tank.stock,
        purchasePrice: tank.purchasePrice,
        salePrice: tank.salePrice
      });
    } else {
      setEditingTank(null);
      setFormData({ brand: '', weight: 25, unit: 'lb', stock: 0, purchasePrice: 0, salePrice: 0 });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const allTanks = db.getTanks();
    if (editingTank) {
      // Map existing tanks and merge formData into the matching one; explicitly typing as Tank[]
      const updated: Tank[] = allTanks.map(t => t.id === editingTank.id ? { ...t, ...formData } : t);
      db.saveTanks(updated);
    } else {
      const newTank: Tank = {
        ...formData,
        id: Date.now().toString(),
        unit: formData.unit
      };
      db.saveTanks([...allTanks, newTank]);
    }
    setIsModalOpen(false);
    loadTanks();
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      const updated = tanks.filter(t => t.id !== id);
      db.saveTanks(updated);
      loadTanks();
    }
  };

  const filteredTanks = tanks.filter(t => 
    t.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Inventario de Tanques</h2>
          <p className="text-gray-500">Control de stock y precios</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          <Plus size={20} />
          <span>Agregar Tanque</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              placeholder="Buscar por marca..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-4">Producto / Marca</th>
                <th className="px-6 py-4">Peso</th>
                <th className="px-6 py-4 text-center">Stock</th>
                <th className="px-6 py-4">P. Compra</th>
                <th className="px-6 py-4">P. Venta</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTanks.map((tank) => (
                <tr key={tank.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                        <Package size={18} />
                      </div>
                      <span className="font-semibold text-gray-800">{tank.brand}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{tank.weight} {tank.unit}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        tank.stock <= 5 ? 'bg-red-100 text-red-600' : 
                        tank.stock <= 10 ? 'bg-yellow-100 text-yellow-600' : 
                        'bg-green-100 text-green-600'
                      }`}>
                        {tank.stock} unid.
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">C$ {tank.purchasePrice}</td>
                  <td className="px-6 py-4 font-bold text-gray-900">C$ {tank.salePrice}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleOpenModal(tank)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(tank.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTanks.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              No se encontraron tanques en el inventario.
            </div>
          )}
        </div>
      </div>

      {/* Modal CRUD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-in zoom-in duration-300">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">
                {editingTank ? 'Editar Tanque' : 'Nuevo Tanque'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Marca</label>
                <input 
                  type="text"
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.brand}
                  onChange={(e) => setFormData({...formData, brand: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Peso</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Unidad</label>
                  <select 
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.unit}
                    onChange={(e) => setFormData({...formData, unit: e.target.value as any})}
                  >
                    <option value="lb">lb</option>
                    <option value="kg">kg</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Stock Inicial</label>
                <input 
                  type="number"
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.stock}
                  onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">P. Compra (C$)</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({...formData, purchasePrice: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">P. Venta (C$)</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.salePrice}
                    onChange={(e) => setFormData({...formData, salePrice: Number(e.target.value)})}
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t flex gap-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 px-4 py-3 border rounded-xl font-semibold hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSave}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 shadow-lg shadow-blue-200"
              >
                {editingTank ? 'Actualizar' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
