
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  BarChart3, 
  Settings as SettingsIcon,
  Menu,
  X,
  LogOut
} from 'lucide-react';

import Splash from './views/Splash';
import Login from './views/Login';
import Dashboard from './views/Dashboard';
import Inventory from './views/Inventory';
import Customers from './views/Customers';
import Sales from './views/Sales';
import Reports from './views/Reports';
import SettingsView from './views/Settings';
import { db } from './db';
import { AppSettings } from './types';

// Clave única para la persistencia del acceso en almacenamiento interno
const AUTH_KEY = 'silva_auth_access';

const Navigation = ({ settings, onLogout }: { settings: AppSettings, onLogout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Nueva Venta', path: '/sales', icon: ShoppingCart },
    { name: 'Inventario', path: '/inventory', icon: Package },
    { name: 'Clientes', path: '/customers', icon: Users },
    { name: 'Reportes', path: '/reports', icon: BarChart3 },
    { name: 'Configuración', path: '/settings', icon: SettingsIcon },
  ];

  const handleLogoutClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Cerramos el menú móvil antes de salir
    setIsOpen(false);
    onLogout();
  };

  return (
    <>
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-blue-600 text-white shadow-lg sticky top-0 z-50">
        <div className="flex items-center gap-2">
          {settings.logoUrl && (
            <img src={settings.logoUrl} alt="logo" className="w-8 h-8 rounded-full object-cover border border-white/50" />
          )}
          <h1 className="font-bold text-xl">{settings.appName}</h1>
        </div>
        <button 
          type="button"
          onClick={() => setIsOpen(!isOpen)} 
          className="p-2 active:bg-blue-700 rounded-lg transition-colors"
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Sidebar / Mobile Drawer */}
      <aside className={`
        fixed inset-y-0 left-0 z-[60] w-72 bg-white shadow-2xl transition-transform duration-300 transform
        md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:static md:flex md:flex-col h-screen
      `}>
        <div className="hidden md:flex flex-col items-center p-8 border-b">
          <div className="p-2 bg-blue-50 rounded-2xl mb-4 shadow-inner">
            <img src={settings.logoUrl} alt="logo" className="w-20 h-20 rounded-xl shadow-md object-cover" />
          </div>
          <h1 className="font-bold text-2xl text-blue-800">{settings.appName}</h1>
          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-[0.2em] font-black">Distribuidora de Gas</p>
        </div>

        <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  navigate(item.path);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all active:scale-[0.98]
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
                    : 'text-gray-500 hover:bg-blue-50 hover:text-blue-600'}
                `}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span className="font-bold text-sm tracking-tight">{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-6 border-t mt-auto">
          <button 
            type="button"
            onClick={handleLogoutClick}
            className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-red-600 bg-red-50 hover:bg-red-100 transition-all font-bold text-sm active:scale-95 border border-red-200"
          >
            <LogOut size={22} />
            <span>Cerrar Sesión</span>
          </button>
          <p className="text-[9px] text-center text-gray-300 mt-4 uppercase tracking-tighter font-bold">Silva Gas • Almacenamiento Interno Activo</p>
        </div>
      </aside>
      
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
};

const AppContent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showSplash, setShowSplash] = useState(true);
  
  // Usamos localStorage para que el "registro" de sesión también sea persistente en el dispositivo
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem(AUTH_KEY) === 'true';
  });
  
  const [settings, setSettings] = useState<AppSettings>(db.getSettings());

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  // Actualizar configuración cuando cambie la ruta (por si se guardó algo nuevo)
  useEffect(() => {
    setSettings(db.getSettings());
  }, [location.pathname]);

  const handleLogin = () => {
    localStorage.setItem(AUTH_KEY, 'true');
    setIsAuthenticated(true);
    navigate('/');
  };

  const handleLogout = useCallback(() => {
    // 1. Eliminamos el permiso del almacenamiento interno
    localStorage.removeItem(AUTH_KEY);
    // 2. Cambiamos el estado para que React oculte las vistas privadas
    setIsAuthenticated(false);
    // 3. Forzamos la ruta raíz
    navigate('/', { replace: true });
  }, [navigate]);

  if (showSplash) return <Splash settings={settings} />;
  
  // Si no está autenticado, mostramos el Login. 
  // Al cambiar isAuthenticated a false en handleLogout, React mostrará esto automáticamente.
  if (!isAuthenticated) return <Login settings={settings} onLogin={handleLogin} />;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
      <Navigation settings={settings} onLogout={handleLogout} />
      <main className="flex-1 p-4 md:p-10 max-w-7xl mx-auto w-full overflow-x-hidden">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<SettingsView />} />
        </Routes>
      </main>
    </div>
  );
};

const App = () => (
  <HashRouter>
    <AppContent />
  </HashRouter>
);

export default App;
