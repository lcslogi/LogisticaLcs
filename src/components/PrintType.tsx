import React, { useState } from 'react';
import { Printer, Search, AlertCircle, FileText, Settings as SettingsIcon } from 'lucide-react';

const FINAL_ASSEMBLY_CODES = new Set([
  '18831478-00',
  '15835310-00',
  '18583912-00',
  '19583890-00',
  '19044151-00',
  '15881922-00',
  '15778342-00',
  '18950783-00',
  '18950785-00',
  '19387615-00',
  '18583910-00',
  '18950787-00',
  '18876533-00',
  '19387614-00'
].map(c => c.toLowerCase()));

export function PrintTypeControl({ isDark = false }: { isDark?: boolean }) {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<'idle' | 'empty' | 'final' | 'normal'>('idle');
  const [searchedCode, setSearchedCode] = useState('');

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const cleanCode = code.trim();
    
    if (!cleanCode) {
      setResult('empty');
      setSearchedCode('');
      return;
    }

    setSearchedCode(cleanCode);
    
    if (FINAL_ASSEMBLY_CODES.has(cleanCode.toLowerCase())) {
      setResult('final');
    } else {
      setResult('normal');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className={`${isDark ? 'bg-[#121212] border border-white/10 shadow-2xl' : 'bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)]'} rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden flex flex-col min-h-[500px] transition-colors duration-500`}>
      <div className="p-6 sm:p-10 flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full">
        
        <div className={`text-center mb-10 ${isDark ? 'text-zinc-100' : 'text-[#0f172a]'}`}>
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border ${
            isDark ? 'bg-white/5 border-white/10' : 'bg-[#f4f7f9] border-[#e2e8f0]'
          }`}>
            <Printer className="w-8 h-8 text-[#3b82f6]" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tight mb-3">
            Consulta de Impressão
          </h2>
          <p className={`text-lg font-medium ${isDark ? 'text-zinc-400' : 'text-[#64748b]'}`}>
            Verifique o tipo de impressão para a lista de materiais.
          </p>
        </div>

        <div className="w-full relative mb-8">
          <input
            type="text"
            placeholder="Digite ou cole o código..."
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (result !== 'idle') setResult('idle');
            }}
            onKeyDown={handleKeyDown}
            className={`w-full px-6 pl-14 py-4 sm:py-5 border-none rounded-full focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 text-xl font-medium sm:text-2xl transition-all uppercase font-mono ${
                isDark 
                  ? 'bg-white/5 text-zinc-100 placeholder-zinc-500 shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]' 
                  : 'bg-[#f4f7f9] text-[#0f172a] placeholder-[#94a3b8] shadow-inner'
              }`}
            autoFocus
          />
          <Search className={`w-6 h-6 absolute left-5 top-1/2 -translate-y-1/2 ${isDark ? 'text-zinc-500' : 'text-[#94a3b8]'}`} />
          
          <button
            onClick={handleSearch}
            className={`absolute right-2 top-1/2 -translate-y-1/2 text-white px-6 py-2.5 sm:py-3.5 rounded-full font-semibold transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 ${
              isDark ? 'bg-[#3b82f6] hover:bg-[#2563eb] shadow-[#3b82f6]/20' : 'bg-[#133863] hover:bg-[#0f2a4a]'
            }`}
          >
            Consultar
          </button>
        </div>

        <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
          {result === 'empty' && (
            <div className={`border-2 rounded-2xl p-6 flex flex-col items-center justify-center text-center ${
              isDark ? 'bg-white/[0.02] border-white/10' : 'bg-[#f8fafc] border-[#e2e8f0]'
            }`}>
              <AlertCircle className={`w-10 h-10 mb-3 ${isDark ? 'text-zinc-600' : 'text-[#94a3b8]'}`} />
              <h3 className={`text-xl font-semibold ${isDark ? 'text-zinc-400' : 'text-[#64748b]'}`}>Nenhum código inserido</h3>
              <p className={`mt-1 ${isDark ? 'text-zinc-500' : 'text-[#94a3b8]'}`}>Por favor, digite um código de material para consultar.</p>
            </div>
          )}

          {result === 'final' && (
            <div className={`border-2 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-[0_0_40px_rgba(16,185,129,0.15)] relative overflow-hidden ${
              isDark ? 'bg-emerald-950/20 border-emerald-500/20' : 'bg-emerald-50 border-emerald-500/30'
            }`}>
              <div className={`absolute inset-0 rotate-45 scale-150 animate-pulse pointer-events-none ${isDark ? 'bg-emerald-500/5' : 'bg-emerald-400/5'}`} />
              <SettingsIcon className="w-16 h-16 text-emerald-500 mb-4 animate-[spin_4s_linear_infinite]" />
              <h3 className={`text-3xl sm:text-4xl font-bold tracking-tight mb-2 relative z-10 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                FINAL ASSEMBLY
              </h3>
              <p className={`font-mono text-lg font-medium tracking-widest relative z-10 px-4 py-1 rounded-full border ${
                isDark ? 'text-emerald-300 bg-emerald-950/50 border-emerald-800' : 'text-emerald-600/80 bg-emerald-100/50 border-emerald-200'
              }`}>
                {searchedCode.toUpperCase()}
              </p>
            </div>
          )}

          {result === 'normal' && (
            <div className={`border-2 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-[0_0_40px_rgba(251,191,36,0.15)] relative overflow-hidden ${
              isDark ? 'bg-amber-950/20 border-amber-500/20' : 'bg-amber-50 border-amber-400/30'
            }`}>
               <div className={`absolute inset-0 -rotate-45 scale-150 animate-pulse pointer-events-none ${isDark ? 'bg-amber-500/5' : 'bg-amber-400/5'}`} />
               <FileText className="w-16 h-16 text-amber-500 mb-4" />
               <h3 className={`text-3xl sm:text-4xl font-bold tracking-tight mb-2 relative z-10 ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
                 IMPRESSÃO NORMAL
               </h3>
               <p className={`font-mono text-lg font-medium tracking-widest relative z-10 px-4 py-1 rounded-full border ${
                 isDark ? 'text-amber-300 bg-amber-950/50 border-amber-800' : 'text-amber-600/80 bg-amber-100/50 border-amber-200'
               }`}>
                 {searchedCode.toUpperCase()}
               </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
