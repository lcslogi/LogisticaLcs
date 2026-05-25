import { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { PartsControl } from './components/PartsControl';
import { ListsControl } from './components/ListsControl';
import { LCSLogiControl } from './components/LCSLogiControl';
import { DataCleansing } from './components/DataCleansing';
import { PrintTypeControl } from './components/PrintType';
import { PackageSearch, Clock, Layers, Sparkles, Printer, Sun, Moon } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'parts' | 'lists' | 'lcslogi' | 'cleansing' | 'print'>('parts');
  const [userTheme, setUserTheme] = useLocalStorage<'light' | 'dark'>('logix-theme', 'light');

  const isForcedDark = activeTab === 'lcslogi' || activeTab === 'cleansing';
  const effectiveTheme = isForcedDark ? 'dark' : userTheme;
  const isDark = effectiveTheme === 'dark';
  const isPureBlack = activeTab === 'cleansing';

  const bgColorClass = isPureBlack ? 'bg-[#000000] text-zinc-100' : isDark ? 'bg-[#0a0a0a] text-zinc-100' : 'bg-[#EBF2F9] text-[#0f172a]';
  const headerBgClass = isPureBlack ? 'bg-white/5 border border-white/10 backdrop-blur-[40px]' : isDark ? 'bg-[#151515] border border-white/10 backdrop-blur-md' : 'bg-white';

  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 selection:bg-[#3b82f6]/20 ${bgColorClass} py-4 px-4 sm:px-8`}>
      {/* Top Nav */}
      <header className="flex items-center justify-between mb-8 sm:mb-12 max-w-[1600px] mx-auto transition-colors duration-500">
        <div className={`flex items-center gap-2 px-6 py-3 rounded-full shadow-sm transition-colors ${headerBgClass}`}>
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#133863] to-[#3b82f6]"></div>
          <span className="font-semibold text-lg tracking-tight">Logix</span>
        </div>
        
        <div className="flex items-center gap-3">
          {!isForcedDark && (
             <button
                onClick={() => setUserTheme(userTheme === 'light' ? 'dark' : 'light')}
                className={`p-3 rounded-full shadow-sm transition-all ${isDark ? 'bg-white/5 border border-white/10 text-zinc-400 hover:text-white' : 'bg-white text-[#64748b] hover:text-[#0f172a] hover:shadow-md'}`}
              >
                {userTheme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
          )}
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 sm:mb-12 gap-6">
          <h1 className={`text-4xl sm:text-5xl font-light tracking-tight transition-colors ${isDark ? 'text-zinc-200' : 'text-[#0f172a]'}`}>
            Bem-vindo ao <span className="font-medium">Logix</span>
          </h1>

          <div className={`flex p-1.5 rounded-full shadow-sm self-start sm:self-auto overflow-x-auto max-w-full transition-colors ${isPureBlack ? 'bg-white/5 border border-white/10 backdrop-blur-[40px]' : isDark ? 'bg-white/5 border border-white/10 backdrop-blur-md' : 'bg-white/60 backdrop-blur-md'}`}>
            <button
              onClick={() => setActiveTab('parts')}
              className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'parts' 
                  ? isDark ? 'bg-white/10 text-white shadow-md' : 'bg-[#133863] text-white shadow-md'
                  : isDark ? 'text-zinc-400 hover:text-white' : 'text-[#64748b] hover:text-[#0f172a] hover:bg-white/50'
              }`}
            >
              <PackageSearch className="w-4 h-4" />
              Peças Pendentes
            </button>
            <button
              onClick={() => setActiveTab('lists')}
              className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'lists' 
                  ? isDark ? 'bg-white/10 text-white shadow-md' : 'bg-[#133863] text-white shadow-md'
                  : isDark ? 'text-zinc-400 hover:text-white' : 'text-[#64748b] hover:text-[#0f172a] hover:bg-white/50'
              }`}
            >
              <Clock className="w-4 h-4" />
              Rastreio
            </button>
            <button
              onClick={() => setActiveTab('print')}
              className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'print' 
                  ? isDark ? 'bg-white/10 text-white shadow-md' : 'bg-[#133863] text-white shadow-md'
                  : isDark ? 'text-zinc-400 hover:text-white' : 'text-[#64748b] hover:text-[#0f172a] hover:bg-white/50'
              }`}
            >
              <Printer className="w-4 h-4" />
              Impressão
            </button>
            <button
              onClick={() => setActiveTab('lcslogi')}
              className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'lcslogi' 
                  ? 'bg-[#0071e3] text-white shadow-[0_0_15px_rgba(0,113,227,0.4)]' 
                  : isDark ? 'text-zinc-400 hover:text-white' : 'text-[#64748b] hover:text-[#0f172a] hover:bg-white/50'
              }`}
            >
              <Layers className="w-4 h-4" />
              LCSLogi
            </button>
            <button
              onClick={() => setActiveTab('cleansing')}
              className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'cleansing' 
                  ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.2)]' 
                  : isDark ? 'text-zinc-400 hover:text-white' : 'text-[#64748b] hover:text-[#0f172a] hover:bg-white/50'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Data Cleansing
            </button>
          </div>
        </div>

        <div className="w-full relative z-10 pt-4">
          {activeTab === 'parts' && <PartsControl isDark={isDark} />}
          {activeTab === 'lists' && <ListsControl isDark={isDark} />}
          {activeTab === 'print' && <PrintTypeControl isDark={isDark} />}
          {activeTab === 'lcslogi' && <LCSLogiControl />}
          {activeTab === 'cleansing' && <DataCleansing />}
        </div>
      </main>
    </div>
  );
}
