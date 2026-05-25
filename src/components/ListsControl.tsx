import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, History, Clock } from 'lucide-react';
import { TrackedList } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { formatDuration, formatDate } from '../lib/utils';

function LiveTimer({ startTime, className }: { startTime: number, className?: string }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className={className}>
      {formatDuration(now - startTime)}
    </span>
  );
}

export function ListsControl({ isDark = false }: { isDark?: boolean }) {
  const [lists, setLists] = useLocalStorage<TrackedList[]>('logistics-lists', []);
  const [listCode, setListCode] = useState('');

  const handleStartTracking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!listCode.trim()) return;

    const newList: TrackedList = {
      id: crypto.randomUUID(),
      listCode: listCode.trim().toUpperCase(),
      startTime: Date.now(),
      endTime: null,
      status: 'active',
    };

    setLists((prev) => [newList, ...prev]);
    setListCode('');
  };

  const handleFinish = (id: string) => {
    setLists((prev) => 
      prev.map((list) => 
        list.id === id 
          ? { ...list, status: 'finished', endTime: Date.now() } 
          : list
      )
    );
  };

  const activeLists = lists.filter(l => l.status === 'active').sort((a, b) => b.startTime - a.startTime);
  const finishedLists = lists.filter(l => l.status === 'finished').sort((a, b) => (b.endTime || 0) - (a.endTime || 0));

  return (
    <div className={`${isDark ? 'bg-[#121212] border border-white/10 shadow-2xl' : 'bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)]'} rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden flex flex-col h-[600px] lg:h-[calc(100vh-260px)] min-h-[600px] transition-colors duration-500`}>
      <div className="p-6 sm:p-8 sm:pb-6">
        <div className="flex justify-between items-center mb-8">
          <h2 className={`text-2xl font-medium ${isDark ? 'text-zinc-100' : 'text-[#0f172a]'}`}>Rastreio de Listas</h2>
          <div className="flex gap-2">
            <span className="text-xs font-bold text-white bg-[#3b82f6] px-4 py-1.5 rounded-full uppercase tracking-wider shadow-md shadow-[#3b82f6]/20">
              {activeLists.length} Ativas
            </span>
          </div>
        </div>
        
        <form onSubmit={handleStartTracking} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Código da Lista (ex: BXQ...)"
              value={listCode}
              onChange={(e) => setListCode(e.target.value)}
              className={`w-full px-6 py-3.5 rounded-full border-none focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/50 font-medium font-mono uppercase transition-colors ${
                isDark 
                  ? 'bg-white/5 text-zinc-100 placeholder-zinc-500' 
                  : 'bg-[#f4f7f9] text-[#0f172a] placeholder-[#94a3b8]'
              }`}
              required
            />
          </div>
          <button
            type="submit"
            className="bg-[#3b82f6] hover:bg-[#2563eb] text-white px-8 py-3.5 rounded-full font-medium flex items-center justify-center transition-colors shadow-lg shadow-[#3b82f6]/20 shrink-0"
          >
            <Play className="w-5 h-5 fill-current sm:mr-2" />
            <span className="hidden sm:inline">Iniciar</span>
          </button>
        </form>
      </div>

      <div className="flex-1 overflow-auto px-6 sm:px-8 pb-4 space-y-4">
        {activeLists.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center h-full">
             <CheckCircle2 className={`w-16 h-16 mb-4 ${isDark ? 'text-zinc-700' : 'text-[#e2e8f0]'}`} strokeWidth={1} />
             <p className={`font-medium text-lg ${isDark ? 'text-zinc-400' : 'text-[#64748b]'}`}>Nenhuma lista em aberto</p>
          </div>
        ) : (
          activeLists.map((list) => (
            <div 
              key={list.id} 
              className={`text-white p-5 rounded-[1.5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lg transition-all ${
                isDark ? 'bg-[#151515] border border-white/5' : 'bg-[#133863] shadow-[#133863]/10'
              }`}
            >
              <div>
                <div className="font-mono font-medium text-xl tracking-tight mb-1.5">
                  {list.listCode}
                </div>
                <div className={`text-sm font-medium flex items-center ${isDark ? 'text-zinc-400' : 'text-[#94a3b8]'}`}>
                  <Clock className="w-4 h-4 mr-1.5 opacity-70" />
                  Início: {formatDate(list.startTime)}
                </div>
              </div>
              
              <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-8 w-full sm:w-auto p-4 sm:p-0 bg-white/5 sm:bg-transparent rounded-xl sm:rounded-none">
                <LiveTimer 
                  startTime={list.startTime} 
                  className={`text-2xl sm:text-3xl font-light tabular-nums tracking-wider ${isDark ? 'text-[#3b82f6]' : 'text-white'}`}
                />
                <button
                  onClick={() => handleFinish(list.id)}
                  className={`flex items-center justify-center w-12 h-12 sm:w-auto sm:px-6 sm:py-3 rounded-full text-sm font-semibold transition-transform hover:scale-105 shadow-md ${
                    isDark 
                      ? 'bg-[#3b82f6] text-white hover:bg-[#2563eb]' 
                      : 'bg-white text-[#133863] hover:bg-[#f4f7f9]'
                  }`}
                  title="Finalizar"
                >
                  <CheckCircle2 className="w-5 h-5 sm:mr-2" />
                  <span className="hidden sm:inline">Finalizar</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* History Panel */}
      <div className={`p-6 sm:p-8 border-t shrink-0 ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-[#f8fafc] border-[#f1f5f9]'}`}>
        <h3 className={`text-sm font-bold tracking-wider uppercase mb-5 flex items-center gap-2 ${isDark ? 'text-zinc-500' : 'text-[#64748b]'}`}>
          <History className="w-4 h-4" />
          Histórico Concluído
        </h3>
        
        {finishedLists.length === 0 ? (
          <p className={`font-medium ${isDark ? 'text-zinc-500' : 'text-[#94a3b8]'}`}>
            O histórico de listas aparecerá aqui.
          </p>
        ) : (
          <div className="space-y-3 max-h-[160px] overflow-auto pr-2">
            {finishedLists.slice(0, 10).map((list) => (
              <div key={list.id} className={`flex flex-wrap sm:flex-nowrap items-center justify-between p-3.5 rounded-xl shadow-sm border transition-colors ${
                isDark ? 'bg-[#1a1a1a] border-white/5' : 'bg-white border-[#f1f5f9]'
              }`}>
                <div className="flex items-center gap-4 w-full sm:w-auto mb-2 sm:mb-0">
                  <span className={`font-mono text-sm font-semibold ${isDark ? 'text-zinc-200' : 'text-[#0f172a]'}`}>
                    {list.listCode}
                  </span>
                  <span className={`text-xs font-medium hidden sm:inline border-l pl-4 ${isDark ? 'text-zinc-500 border-white/10' : 'text-[#94a3b8] border-[#e2e8f0]'}`}>
                    {formatDate(list.startTime)}
                  </span>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <span className={`text-sm font-medium tabular-nums px-3 py-1 rounded-full border ${
                    isDark ? 'text-[#3b82f6] bg-[#3b82f6]/10 border-[#3b82f6]/20' : 'text-[#133863] bg-[#f4f7f9] border-[#e2e8f0]'
                  }`}>
                    {formatDuration((list.endTime || 0) - list.startTime)}
                  </span>
                  <CheckCircle2 className={`w-5 h-5 ${isDark ? 'text-emerald-500' : 'text-[#3b82f6]'}`} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
