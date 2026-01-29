
import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Camera, RotateCcw, AlertCircle } from 'lucide-react';
import { db } from '../db';
import { AppSettings } from '../types';

const SettingsView: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(db.getSettings());
  const [tempSettings, setTempSettings] = useState<AppSettings>(settings);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const handleSave = () => {
    db.saveSettings(tempSettings);
    setSettings(tempSettings);
    setSaveStatus('Configuración guardada correctamente.');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleReset = () => {
    if (confirm('¿Restablecer configuración por defecto?')) {
      const initial = { appName: 'Silva', logoUrl: 'https://picsum.photos/id/1012/200/200', currency: 'C$' };
      setTempSettings(initial);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Configuración</h2>
          <p className="text-gray-500">Personaliza la identidad de tu aplicación</p>
        </div>
        <button 
          onClick={handleSave}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          <Save size={20} />
          <span>Guardar Cambios</span>
        </button>
      </div>

      {saveStatus && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-4">
          <AlertCircle size={20} />
          <span className="font-semibold">{saveStatus}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* Branding Section */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <h3 className="text-lg font-bold text-gray-800 border-b pb-4">Identidad del Negocio</h3>
          
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="relative group">
              <img 
                src={tempSettings.logoUrl} 
                alt="Logo Preview" 
                className="w-32 h-32 rounded-3xl object-cover border-4 border-gray-50 shadow-xl" 
              />
              <div className="absolute inset-0 bg-black/40 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer">
                <Camera size={24} />
              </div>
            </div>
            <p className="text-xs text-gray-400 text-center italic">Sube una URL de imagen para actualizar tu logo</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Nombre de la App / Empresa</label>
              <input 
                type="text"
                className="w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                value={tempSettings.appName}
                onChange={(e) => setTempSettings({...tempSettings, appName: e.target.value})}
                placeholder="Ej. Silva Gas"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">URL del Logo (Icono)</label>
              <input 
                type="text"
                className="w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                value={tempSettings.logoUrl}
                onChange={(e) => setTempSettings({...tempSettings, logoUrl: e.target.value})}
                placeholder="https://ejemplo.com/mi-logo.png"
              />
            </div>
          </div>
        </section>

        {/* Region & Currency */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <h3 className="text-lg font-bold text-gray-800 border-b pb-4">Localización</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Moneda Predeterminada</label>
              <select 
                className="w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none"
                value={tempSettings.currency}
                onChange={(e) => setTempSettings({...tempSettings, currency: e.target.value})}
              >
                <option value="C$">Córdobas (C$)</option>
                <option value="$">Dólares ($)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">País</label>
              <input 
                type="text"
                disabled
                className="w-full px-4 py-3 bg-gray-100 border rounded-xl text-gray-500"
                value="Nicaragua"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-center pt-8">
          <button 
            onClick={handleReset}
            className="text-gray-400 hover:text-red-500 flex items-center gap-2 transition-colors font-semibold"
          >
            <RotateCcw size={18} />
            Restablecer a valores de fábrica
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
