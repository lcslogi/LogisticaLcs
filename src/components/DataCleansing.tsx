import React, { useState } from 'react';
import { Sparkles, Trash2, Copy, Check, Loader2, Database } from 'lucide-react';

interface ToastData {
  id: number;
  message: string;
}

export function DataCleansing() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const addToast = (message: string) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const handleProcess = () => {
    if (!input.trim()) return;
    setIsProcessing(true);
    
    setTimeout(() => {
      // Extrai OBRIGATORIAMENTE BXQBRS seguido de EXATAMENTE 10 números,
      // ignorando qualquer sujeira que esteja colada antes ou depois.
      const regex = /BXQBRS\d{10}/g;
      const matches = input.toUpperCase().match(regex) || [];
      const uniqueMatches = Array.from(new Set(matches));
      
      setResults(uniqueMatches);
      setIsProcessing(false);
      
      if (uniqueMatches.length > 0) {
        addToast(`Extraídos ${uniqueMatches.length} códigos únicos.`);
      } else {
        addToast('Nenhum código encontrado.');
      }
    }, 800);
  };

  const handleClear = () => {
    setInput('');
    setResults([]);
    addToast('Área de trabalho limpa.');
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(code);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyAll = () => {
    if (results.length === 0) return;
    navigator.clipboard.writeText(results.join('\n'));
    addToast('Todos os códigos copiados.');
  };

  return (
    <div className="min-h-[800px] text-white flex flex-col font-sans relative">
      {/* Background with glowing orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-white/[0.02] blur-[120px]" />
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] rounded-full bg-white/[0.02] blur-[100px]" />
      </div>

      <div className="relative z-10 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10">
          <div>
            <h2 className="text-3xl font-light tracking-tight text-white/90">Data Cleansing</h2>
            <p className="text-xs text-white/40 uppercase tracking-[0.25em] mt-2 font-medium">Extração de Códigos Identificadores</p>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleClear}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-white/60 hover:text-white hover:bg-white/[0.05] transition-all border border-transparent hover:border-white/[0.05]"
            >
              <Trash2 className="w-4 h-4" />
              Limpar
            </button>
            <button
              onClick={handleProcess}
              disabled={isProcessing || !input.trim()}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium bg-white text-black hover:bg-white/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {isProcessing ? 'Processando...' : 'Processar'}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Input Area */}
          <div className="relative group min-h-[500px]">
            <div className={`absolute inset-0 bg-gradient-to-b from-white/[0.05] to-transparent rounded-[2rem] opacity-0 transition-opacity duration-500 ${isProcessing ? 'opacity-100' : 'group-hover:opacity-100'} pointer-events-none`} />
            
            <div className="bg-[#0a0a0a]/50 backdrop-blur-[40px] border border-white/[0.05] rounded-[2rem] p-6 shadow-2xl relative overflow-hidden h-full flex flex-col">
              
              {/* Scanner Line */}
              {isProcessing && (
                <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-green-400/50 to-transparent animate-[scan-line_1.5s_linear_infinite] shadow-[0_0_15px_rgba(74,222,128,0.3)] z-20" />
              )}

              <div className="flex items-center justify-between mb-4">
                <span className="text-xs text-white/40 uppercase tracking-[0.25em] font-medium">Dados Brutos</span>
                <span className="text-xs text-white/20 font-mono">{input.length} chars</span>
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Cole o texto sujo contendo os códigos aqui..."
                className="w-full flex-1 min-h-[400px] bg-transparent text-white/70 font-mono text-sm leading-relaxed resize-none focus:outline-none placeholder-white/20 scrollbar-thin scrollbar-thumb-white/10"
                spellCheck={false}
              />
            </div>
          </div>

          {/* Results Area */}
          <div className="flex flex-col h-full">
            <div className="bg-[#0a0a0a]/50 backdrop-blur-[40px] border border-white/[0.05] rounded-[2rem] p-6 shadow-2xl flex flex-col h-full min-h-[500px] max-h-[600px]">
              
              <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/[0.05] shrink-0">
                <div>
                  <span className="text-xs text-white/40 uppercase tracking-[0.25em] font-medium block mb-1">Códigos Extraídos</span>
                  <div className="text-3xl font-light text-white/90 tabular-nums">{results.length}</div>
                </div>
                {results.length > 0 && (
                  <button
                    onClick={handleCopyAll}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.08] text-xs font-medium text-white/70 hover:text-white transition-all backdrop-blur-md"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copiar Tudo
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto pr-2 space-y-2 pb-4">
                {results.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-white/20 pt-16">
                    <Database className="w-12 h-12 mb-4 opacity-50" strokeWidth={1} />
                    <p className="font-medium text-sm">Nenhum código processado</p>
                  </div>
                ) : (
                  results.map((code, index) => (
                    <div
                      key={code}
                      className="group flex flex-wrap sm:flex-nowrap items-center justify-between p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.08] transition-all animate-[fade-in_0.4s_ease-out_forwards]"
                      style={{ animationDelay: `${Math.min(index * 30, 500)}ms`, opacity: 0 }}
                    >
                      <span className="font-mono text-sm text-white/80 tracking-wide mb-2 sm:mb-0">
                        <span className="text-white/40">BXQBRS</span>
                        {code.replace('BXQBRS', '')}
                      </span>
                      <button
                        onClick={() => handleCopy(code)}
                        className="p-2 rounded-full bg-transparent hover:bg-white/10 text-white/40 hover:text-white transition-colors"
                        title="Copiar código"
                      >
                        {copiedId === code ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Custom Toasts */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
          {toasts.map(toast => (
            <div
              key={toast.id}
              className="px-4 py-3 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl backdrop-blur-xl animate-[fade-in_0.3s_ease-out_forwards] flex items-center gap-3 text-sm text-white/90"
            >
              <Check className="w-4 h-4 text-green-400" />
              {toast.message}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
