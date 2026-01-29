
import React from 'react';
import { Flame } from 'lucide-react';
import { AppSettings } from '../types';

interface Props {
  settings: AppSettings;
}

const Splash: React.FC<Props> = ({ settings }) => {
  return (
    <div className="fixed inset-0 bg-blue-600 flex flex-col items-center justify-center text-white transition-opacity duration-1000">
      <div className="animate-bounce mb-6">
        {settings.logoUrl ? (
          <img 
            src={settings.logoUrl} 
            alt="Logo" 
            className="w-32 h-32 rounded-3xl object-cover shadow-2xl border-4 border-white/20" 
          />
        ) : (
          <div className="bg-white p-6 rounded-full text-blue-600 shadow-xl">
            <Flame size={64} />
          </div>
        )}
      </div>
      <h1 className="text-4xl font-bold tracking-tight mb-2">{settings.appName}</h1>
      <p className="text-blue-100 animate-pulse">Sistemas Gas de Nicaragua</p>
      
      <div className="absolute bottom-12 flex flex-col items-center gap-2">
        <div className="w-12 h-1 bg-white/20 rounded-full overflow-hidden">
          <div className="w-1/2 h-full bg-white animate-[loading_1.5s_ease-in-out_infinite]"></div>
        </div>
        <span className="text-xs uppercase tracking-widest text-blue-200">Cargando Sistema</span>
      </div>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default Splash;
