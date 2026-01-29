
import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { ShoppingCart, User, Package, CheckCircle, ArrowRight, Printer, X, FileText, AlertTriangle } from 'lucide-react';
import { db } from '../db';
import { Customer, Tank, Sale, AppSettings } from '../types';

const Sales: React.FC = () => {
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [tanks, setTanks] = useState<Tank[]>([]);
  const [settings, setSettings] = useState<AppSettings>(db.getSettings());
  
  // Selection state
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedTank, setSelectedTank] = useState<Tank | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [searchCust, setSearchCust] = useState('');
  const [lastSaleId, setLastSaleId] = useState<string | null>(null);
  const [showTicket, setShowTicket] = useState(false);

  // Function to reset the entire form state
  const resetForm = useCallback(() => {
    const allCustomers = db.getCustomers();
    const availableTanks = db.getTanks().filter(t => t.stock > 0);
    
    setCustomers(allCustomers);
    setTanks(availableTanks);
    setSettings(db.getSettings());
    
    setStep(1);
    setSelectedCustomer(null);
    setSelectedTank(null);
    setQuantity(1);
    setSearchCust('');
    setLastSaleId(null);
    setShowTicket(false);
  }, []);

  // Reset form whenever the user navigates to this view (e.g. clicking menu item)
  useEffect(() => {
    if (location.pathname === '/sales') {
      resetForm();
    }
  }, [location.pathname, resetForm]);

  const total = selectedTank ? selectedTank.salePrice * quantity : 0;
  const profit = selectedTank ? (selectedTank.salePrice - selectedTank.purchasePrice) * quantity : 0;

  const handleFinish = () => {
    if (!selectedCustomer || !selectedTank) return;
    
    const saleId = 'sale-' + Date.now();
    const newSale: Sale = {
      id: saleId,
      customerId: selectedCustomer.id,
      tankId: selectedTank.id,
      quantity,
      totalPrice: total,
      profit,
      date: new Date().toISOString()
    };

    db.addSale(newSale);
    setLastSaleId(saleId);
    setStep(4); // Success step
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchCust.toLowerCase())
  );

  // Empty state if no products are available
  if (tanks.length === 0 && step < 4) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-dashed border-gray-300 text-center animate-in fade-in duration-500 my-8">
        <div className="bg-yellow-50 p-6 rounded-full text-yellow-600 mb-6">
          <AlertTriangle size={48} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Sin Inventario Disponible</h2>
        <p className="text-gray-500 max-w-sm mb-8">No hay tanques registrados con stock mayor a cero. Por favor, actualiza el inventario antes de realizar una venta.</p>
        <button 
          onClick={() => window.location.hash = '#/inventory'}
          className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          Ir a Inventario
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
      
      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #thermal-ticket, #thermal-ticket * { visibility: visible; }
          #thermal-ticket { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%; 
            border: none;
            box-shadow: none;
            margin: 0;
            padding: 20px;
          }
        }
      `}</style>

      {/* Stepper Header */}
      {step < 4 && (
        <div className="flex items-center justify-between mb-8 px-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex flex-col items-center gap-2 flex-1">
              <div className="flex items-center w-full">
                <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                  step === s ? 'bg-blue-600 text-white scale-110 shadow-lg shadow-blue-200' : 
                  step > s ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {step > s ? <CheckCircle size={20} /> : s}
                </div>
                {s < 3 && <div className={`flex-1 h-1 mx-2 rounded-full ${step > s ? 'bg-green-500' : 'bg-gray-200'}`}></div>}
              </div>
              <span className={`text-[10px] uppercase font-bold tracking-tighter mt-1 ${step >= s ? 'text-blue-600' : 'text-gray-400'}`}>
                {s === 1 ? 'Cliente' : s === 2 ? 'Producto' : 'Resumen'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Step 1: Select Customer */}
      {step === 1 && (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-3 text-gray-800 font-bold text-xl mb-4">
            <User className="text-blue-600" />
            <h3>Seleccionar Cliente</h3>
          </div>
          <input 
            type="text"
            placeholder="Buscar por nombre o teléfono..."
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-inner"
            value={searchCust}
            onChange={(e) => setSearchCust(e.target.value)}
          />
          <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2 scrollbar-thin">
            {filteredCustomers.length > 0 ? filteredCustomers.map(c => (
              <button 
                key={c.id}
                onClick={() => { setSelectedCustomer(c); setStep(2); }}
                className={`w-full text-left p-4 rounded-xl border transition-all active:scale-[0.98] ${
                  selectedCustomer?.id === c.id ? 'border-blue-600 bg-blue-50 shadow-sm' : 'border-gray-100 hover:bg-gray-50'
                }`}
              >
                <div className="flex justify-between items-center">
                   <div>
                      <p className="font-bold text-gray-800">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.phone}</p>
                   </div>
                   <ArrowRight size={16} className="text-gray-300" />
                </div>
              </button>
            )) : (
              <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-xl">
                No se encontraron clientes
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 2: Select Tank */}
      {step === 2 && (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-3 text-gray-800 font-bold text-xl mb-4">
            <Package className="text-blue-600" />
            <h3>Seleccionar Tanque</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tanks.map(t => (
              <button 
                key={t.id}
                onClick={() => { setSelectedTank(t); setStep(3); }}
                className="text-left p-4 rounded-2xl border border-gray-100 hover:border-blue-600 hover:bg-blue-50 transition-all flex justify-between items-center group active:scale-95 shadow-sm"
              >
                <div>
                  <p className="font-bold text-gray-800">{t.brand}</p>
                  <p className="text-xs text-gray-500">{t.weight} {t.unit} • Stock: <span className="font-bold text-blue-600">{t.stock}</span></p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-blue-600">{settings.currency} {t.salePrice}</p>
                  <ArrowRight size={16} className="text-blue-400 opacity-0 group-hover:opacity-100 ml-auto transition-opacity" />
                </div>
              </button>
            ))}
          </div>
          <button onClick={() => setStep(1)} className="w-full py-3 text-gray-400 font-semibold text-sm hover:text-gray-600 transition-colors">Regresar a Clientes</button>
        </div>
      )}

      {/* Step 3: Review & Quantity */}
      {step === 3 && selectedCustomer && selectedTank && (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <div className="text-center space-y-1">
            <h3 className="text-2xl font-bold text-gray-800">Finalizar Venta</h3>
            <p className="text-gray-500">Verifica los detalles antes de confirmar</p>
          </div>
          
          <div className="space-y-4 p-6 bg-gray-50 rounded-2xl border border-gray-100">
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium text-sm">Cliente</span>
              <span className="font-bold text-gray-800">{selectedCustomer.name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium text-sm">Producto</span>
              <span className="font-bold text-gray-800">{selectedTank.brand} {selectedTank.weight}{selectedTank.unit}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium text-sm">Precio Unitario</span>
              <span className="font-bold text-gray-800">{settings.currency} {selectedTank.salePrice}</span>
            </div>
            <div className="pt-4 border-t border-gray-200">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Cantidad a vender</label>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 bg-white border rounded-xl flex items-center justify-center text-2xl font-bold shadow-sm active:bg-gray-100 transition-colors"
                >-</button>
                <div className="flex-1 text-center text-4xl font-black text-blue-600">{quantity}</div>
                <button 
                  onClick={() => setQuantity(Math.min(selectedTank.stock, quantity + 1))}
                  className="w-12 h-12 bg-white border rounded-xl flex items-center justify-center text-2xl font-bold shadow-sm active:bg-gray-100 transition-colors"
                >+</button>
              </div>
              <p className="text-[10px] text-center text-gray-400 mt-2 uppercase tracking-widest">Máximo disponible: {selectedTank.stock}</p>
            </div>
          </div>

          <div className="flex justify-between items-end border-b pb-4">
            <span className="text-gray-500 text-sm mb-1">Total a cobrar</span>
            <span className="text-4xl font-black text-gray-900">{settings.currency} {total.toLocaleString()}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <button onClick={() => setStep(2)} className="py-4 border border-gray-200 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition-all">Atrás</button>
            <button 
              onClick={handleFinish}
              className="py-4 bg-green-600 text-white rounded-xl font-bold shadow-lg shadow-green-100 hover:bg-green-700 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              Confirmar Venta
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Success Screen */}
      {step === 4 && (
        <div className="space-y-6">
          <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center animate-in zoom-in duration-500">
            <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <CheckCircle size={48} strokeWidth={3} />
            </div>
            <h2 className="text-3xl font-black text-gray-800 mb-2">¡Venta Exitosa!</h2>
            <p className="text-gray-500 mb-10">El inventario ha sido actualizado correctamente y la transacción registrada.</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button 
                onClick={() => setShowTicket(true)}
                className="py-4 bg-purple-600 text-white rounded-2xl font-bold shadow-lg shadow-purple-100 flex items-center justify-center gap-2 hover:bg-purple-700 transition-all active:scale-95"
              >
                <FileText size={20} />
                Generar Ticket
              </button>
              <button 
                onClick={resetForm}
                className="py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-100 flex items-center justify-center gap-2 hover:bg-blue-700 transition-all active:scale-95"
              >
                <ShoppingCart size={20} />
                Nueva Venta
              </button>
            </div>
          </div>

          {/* Ticket Preview Overlay / Modal */}
          {showTicket && (
            <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white p-8 rounded-[2.5rem] w-full max-w-sm relative shadow-2xl animate-in zoom-in duration-300 my-8">
                <button 
                  onClick={() => setShowTicket(false)} 
                  className="absolute -top-4 -right-4 bg-white text-gray-800 p-3 shadow-xl rounded-full hover:bg-gray-100 transition-colors z-[110]"
                >
                  <X size={24} />
                </button>
                
                <div id="thermal-ticket" className="bg-white p-4 text-black font-mono text-xs border border-gray-100 shadow-sm mx-auto">
                  <div className="text-center space-y-1 mb-4">
                    <h2 className="text-xl font-bold uppercase tracking-tighter">{settings.appName}</h2>
                    <p className="text-[9px]">SISTEMAS GAS DE NICARAGUA</p>
                    <p className="text-[9px]">MANAGUA, NICARAGUA</p>
                    <p className="text-[9px]">TEL: 8888-8888</p>
                  </div>
                  
                  <div className="border-t border-dashed border-black my-2"></div>
                  
                  <div className="space-y-1 text-[10px]">
                    <div className="flex justify-between">
                      <span>FECHA:</span>
                      <span>{new Date().toLocaleDateString('es-NI')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>HORA:</span>
                      <span>{new Date().toLocaleTimeString('es-NI')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>TICKET:</span>
                      <span>#{lastSaleId?.split('-')[1]}</span>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-black my-2"></div>

                  <div className="space-y-1 text-[10px]">
                    <p className="font-bold">CLIENTE:</p>
                    <p>{selectedCustomer?.name}</p>
                    <p>TEL: {selectedCustomer?.phone}</p>
                  </div>

                  <div className="border-t border-dashed border-black my-2"></div>

                  <table className="w-full text-[10px]">
                    <thead>
                      <tr className="text-left">
                        <th className="pb-1">CANT</th>
                        <th className="pb-1">DESC</th>
                        <th className="pb-1 text-right">TOTAL</th>
                      </tr>
                    </thead>
                    <tbody className="pt-2">
                      <tr>
                        <td>{quantity}</td>
                        <td>{selectedTank?.brand} {selectedTank?.weight}{selectedTank?.unit}</td>
                        <td className="text-right">{settings.currency} {total}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="border-t border-dashed border-black my-2"></div>

                  <div className="flex justify-between font-bold text-lg">
                    <span>TOTAL:</span>
                    <span>{settings.currency} {total}</span>
                  </div>

                  <div className="border-t border-dashed border-black my-2"></div>

                  <div className="text-center text-[9px] mt-4 italic space-y-1">
                    <p>¡Gracias por su compra!</p>
                    <p>Favor revisar su cilindro antes de retirarse.</p>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  <button 
                    onClick={handlePrint}
                    className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
                  >
                    <Printer size={20} />
                    Imprimir Recibo
                  </button>
                  <p className="text-[10px] text-gray-400 text-center font-medium">Compatible con impresoras térmicas ESC/POS</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Sales;
