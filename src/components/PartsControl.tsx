import React, { useState } from 'react';
import { Plus, Search, Trash2, PackageSearch } from 'lucide-react';
import { Part } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { formatDate } from '../lib/utils';

export function PartsControl({ isDark = false }: { isDark?: boolean }) {
  const [parts, setParts] = useLocalStorage<Part[]>('logistics-parts', []);
  const [sapCode, setSapCode] = useState('');
  const [line, setLine] = useState('');
  const [filterLine, setFilterLine] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sapCode.trim() || !line.trim()) return;

    const newPart: Part = {
      id: crypto.randomUUID(),
      sapCode: sapCode.trim().toUpperCase(),
      line: line.trim().toUpperCase(),
      createdAt: Date.now(),
    };

    setParts((prev) => [newPart, ...prev]);
    setSapCode('');
    setLine('');
  };

  const handleRemove = (id: string) => {
    setParts((prev) => prev.filter((p) => p.id !== id));
  };

  const filteredParts = parts.filter((p) => 
    filterLine ? p.line.includes(filterLine.toUpperCase()) : true
  );

  return (
    <div className={`${isDark ? 'bg-[#121212] border border-white/10 shadow-2xl text-white' : 'bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)]'} rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden flex flex-col h-[600px] lg:h-[calc(100vh-260px)] min-h-[600px] transition-colors duration-500`}>
      <div className="p-6 sm:p-8 sm:pb-6">
        <div className="flex justify-between items-center mb-8">
          <h2 className={`text-2xl font-medium ${isDark ? 'text-zinc-100' : 'text-[#0f172a]'}`}>Peças Pendentes</h2>
          <span className={`text-4xl font-light leading-none ${isDark ? 'text-[#3b82f6]' : 'text-[#133863]'}`}>{parts.length}</span>
        </div>
        
        <form onSubmit={handleRegister} className="flex flex-col sm:flex-row gap-4 mb-2">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Código SAP"
              value={sapCode}
              onChange={(e) => setSapCode(e.target.value)}
              className={`w-full px-6 py-3.5 rounded-full border-none focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/50 font-medium transition-colors ${
                isDark 
                  ? 'bg-white/5 text-zinc-100 placeholder-zinc-500' 
                  : 'bg-[#f4f7f9] text-[#0f172a] placeholder-[#94a3b8]'
              }`}
              required
            />
          </div>
          <div className="sm:w-48">
            <input
              type="text"
              placeholder="Linha"
              value={line}
              onChange={(e) => setLine(e.target.value)}
              className={`w-full px-6 py-3.5 rounded-full border-none focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/50 font-medium uppercase transition-colors ${
                isDark 
                  ? 'bg-white/5 text-zinc-100 placeholder-zinc-500' 
                  : 'bg-[#f4f7f9] text-[#0f172a] placeholder-[#94a3b8]'
              }`}
              required
            />
          </div>
          <button
            type="submit"
            className={`px-8 py-3.5 rounded-full text-white font-medium flex items-center justify-center transition-all shadow-lg shrink-0 ${
              isDark 
              ? 'bg-[#3b82f6] hover:bg-[#2563eb] shadow-[#3b82f6]/20' 
              : 'bg-[#133863] hover:bg-[#0f2a4a] shadow-[#133863]/20'
            }`}
          >
            <Plus className="w-5 h-5 sm:mr-2" />
            <span className="hidden sm:inline">Adicionar</span>
          </button>
        </form>
      </div>

      <div className="px-6 sm:px-8 pb-4">
        <div className="relative">
          <Search className={`w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 ${isDark ? 'text-zinc-500' : 'text-[#94a3b8]'}`} />
          <input
            type="text"
            placeholder="Filtrar por linha..."
            value={filterLine}
            onChange={(e) => setFilterLine(e.target.value)}
            className={`w-full pl-12 pr-6 py-3.5 rounded-full focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/50 font-medium transition-all border ${
              isDark 
                ? 'bg-[#121212] border-white/10 text-zinc-100 placeholder-zinc-500' 
                : 'bg-white border-[#e2e8f0] text-[#0f172a] placeholder-[#94a3b8]'
            }`}
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto px-6 sm:px-8 pb-8 space-y-3">
        {filteredParts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[#94a3b8]">
            <PackageSearch className={`w-16 h-16 mb-4 ${isDark ? 'text-zinc-700' : 'text-[#e2e8f0]'}`} strokeWidth={1} />
            <p className={`font-medium text-lg ${isDark ? 'text-zinc-400' : 'text-[#64748b]'}`}>Nenhuma peça na fila</p>
          </div>
        ) : (
          filteredParts.map((part) => (
            <div 
              key={part.id} 
              className={`group p-5 rounded-[1.5rem] flex items-center justify-between gap-4 transition-all border ${
                isDark
                  ? 'bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/10'
                  : 'bg-white border-[#f1f5f9] hover:bg-[#f8fafc] hover:border-[#e2e8f0]'
              }`}
            >
              <div>
                <div className="flex items-center gap-3 mb-1.5">
                  <span className={`font-mono font-semibold text-lg uppercase tracking-tight ${isDark ? 'text-zinc-200' : 'text-[#0f172a]'}`}>
                    {part.sapCode}
                  </span>
                  <span className="text-xs font-bold tracking-wider text-white bg-[#3b82f6] px-3 py-1 rounded-full uppercase shadow-md shadow-[#3b82f6]/20">
                    {part.line}
                  </span>
                </div>
                <span className={`text-sm font-medium ${isDark ? 'text-zinc-500' : 'text-[#94a3b8]'}`}>
                  {formatDate(part.createdAt)}
                </span>
              </div>
              
              <button
                onClick={() => handleRemove(part.id)}
                className={`flex items-center justify-center w-12 h-12 rounded-full shadow-sm text-[#ef4444] hover:bg-[#ef4444] hover:text-white transition-all group-hover:scale-105 border ${
                  isDark
                    ? 'bg-white/[0.02] border-red-500/10 hover:border-[#ef4444]'
                    : 'bg-white border-[#f1f5f9] hover:border-[#ef4444]'
                }`}
                title="Dar Baixa"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
