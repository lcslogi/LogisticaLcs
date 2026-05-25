import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Grid as GridIcon, List, ChevronDown, ChevronUp, Copy, Check, Upload, Activity, Layers } from 'lucide-react';
import { WMSGroupData } from '../types';

export function LCSLogiControl() {
  const [rawData, setRawData] = useState('');
  const [data, setData] = useState<WMSGroupData[]>([]);
  const [isInputOpen, setIsInputOpen] = useState(true);
  const [search, setSearch] = useState('');
  const [filterVMI, setFilterVMI] = useState('All');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');
  const [copiedCode, setCopiedCode] = useState('');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const handleProcess = () => {
    const lines = rawData.split('\n');
    const items: any[] = [];

    for (const line of lines) {
      if (!line.trim()) continue;
      const columns = line.split(/\t/);
      const cols = columns.length > 1 ? columns : line.split(/,/);
      
      let demand = '';
      let status = '';
      let vmi = '';
      let code = '';
      let desc = '';
      
      for (const col of cols) {
        const c = col.trim();
        if (!c) continue;
        
        if (c.includes('BXQ')) demand = c.match(/(BXQ[A-Z0-9]+)/)?.[1] || c;
        else if (c.toLowerCase() === 'não retornado' || c === '#n/a') status = c.toLowerCase() === 'não retornado' ? 'não retornado' : c;
        else if (/(VMI\s*[123])/i.test(c)) {
          const match = c.match(/(VMI\s*[123])/i);
          if (match) vmi = match[1].toUpperCase().replace(/\s+/, ' ');
        }
        else if (/^\d{5,10}-\d{1,4}$/.test(c)) code = c;
        else if (c.length > 4 && !['retornado', '#value!', '#n/a', 'não retornado'].includes(c.toLowerCase())) {
          if (c.length > desc.length) desc = c;
        }
      }
      
      // Fallbacks
      if (!demand) {
        const dMatch = line.match(/(BXQ[A-Z0-9]+)/);
        if (dMatch) demand = dMatch[1];
      }
      if (!status) {
        if (/não retornado/i.test(line)) status = 'não retornado';
      }
      if (!vmi) {
        const vMatch = line.match(/(VMI\s*[123])/i);
        if (vMatch) vmi = vMatch[1].toUpperCase().replace(/\s+/, ' ');
      }
      if (!code) {
        const cMatch = line.match(/\b(\d{5,10}-\d{1,4})\b/);
        if (cMatch) code = cMatch[1];
      }
      if (!desc && !code && !demand) {
        const textChunks = line.split(/[\t,]/).map(t => t.trim()).filter(t => t.length > 4);
        let longest = '';
        for (const t of textChunks) {
          if (!t.includes('BXQ') && !/VMI\s*[123]/i.test(t) && !/^\d{5,10}-\d{1,4}$/.test(t) && !['não retornado', 'retornado', '#VALUE!', '#N/A'].includes(t)) {
            if (t.length > longest.length) longest = t;
          }
        }
        if (longest) desc = longest;
      }

      if (status === 'não retornado') {
        items.push({ demand, status, vmi: vmi || 'VMI ?', code: code || 'S/Código', desc: desc || 'S/Descrição' });
      }
    }

    const grouped = new Map<string, WMSGroupData>();
    for (const item of items) {
      if (!item.demand) continue; 
      if (!grouped.has(item.demand)) {
        grouped.set(item.demand, {
          demand: item.demand,
          vmi: item.vmi,
          status: item.status,
          code: item.code,
          desc: item.desc,
          quantity: 1,
          subItems: [{ code: item.code, description: item.desc }]
        });
      } else {
        const g = grouped.get(item.demand)!;
        g.quantity += 1;
        g.subItems.push({ code: item.code, description: item.desc });
      }
    }

    setData(Array.from(grouped.values()));
    setIsInputOpen(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const toggleExpand = (demand: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(demand)) next.delete(demand);
      else next.add(demand);
      return next;
    });
  };

  const vmiCounts = useMemo(() => {
    const counts = { 'VMI 1': 0, 'VMI 2': 0, 'VMI 3': 0, 'VMI ?': 0 };
    data.forEach(d => {
      if (d.vmi in counts) counts[d.vmi as keyof typeof counts]++;
      // else counts['VMI ?']++;
    });
    return counts;
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchVMI = filterVMI === 'All' || item.vmi === filterVMI;
      const term = search.toLowerCase();
      const matchSearch = !term || 
        item.demand.toLowerCase().includes(term) || 
        item.code.toLowerCase().includes(term) ||
        item.desc.toLowerCase().includes(term) ||
        item.subItems.some(sub => sub.code.toLowerCase().includes(term) || sub.description.toLowerCase().includes(term));
      return matchVMI && matchSearch;
    });
  }, [data, filterVMI, search]);

  return (
    <div className="min-h-[800px] text-zinc-100 flex flex-col font-sans">
      
      {/* Header and Stats */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-[#0071e3]/10 border border-[#0071e3]/30 rounded-xl shadow-[0_0_15px_rgba(0,113,227,0.2)]">
              <Layers className="w-7 h-7 text-[#0071e3]" />
            </div>
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-white">LCSLogi</h2>
              <p className="text-sm text-[#0071e3] font-medium tracking-widest uppercase">VMI Intelligence</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 w-full lg:w-auto">
          {[
            { label: 'Total', value: data.length, color: 'text-white' },
            { label: 'VMI 1', value: vmiCounts['VMI 1'] || 0, color: 'text-blue-400' },
            { label: 'VMI 2', value: vmiCounts['VMI 2'] || 0, color: 'text-purple-400' },
            { label: 'VMI 3', value: vmiCounts['VMI 3'] || 0, color: 'text-emerald-400' }
          ].map(stat => (
            <div key={stat.label} className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4 flex flex-col items-center justify-center min-w-[100px] shadow-lg">
              <span className="text-xs text-zinc-400 font-medium mb-1">{stat.label}</span>
              <span className={`text-2xl font-semibold tracking-tight ${stat.color}`}>{stat.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Import Section */}
      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl overflow-hidden shadow-2xl mb-8 transition-all">
        <button 
          className="w-full flex items-center justify-between p-6 text-left hover:bg-white/5 transition-colors focus:outline-none"
          onClick={() => setIsInputOpen(!isInputOpen)}
        >
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-zinc-400" />
            <h3 className="text-lg font-medium text-white">Importar do WMS</h3>
          </div>
          {isInputOpen ? <ChevronUp className="w-5 h-5 text-zinc-400" /> : <ChevronDown className="w-5 h-5 text-zinc-400" />}
        </button>
        
        <AnimatePresence>
          {isInputOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-6 pb-6"
            >
              <textarea
                value={rawData}
                onChange={(e) => setRawData(e.target.value)}
                placeholder="Cole os dados da planilha aqui (separados por tabulação)..."
                className="w-full h-48 bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-zinc-300 font-mono focus:outline-none focus:ring-2 focus:ring-[#0071e3]/50 focus:border-[#0071e3] transition-all resize-none shadow-inner mb-4"
              />
              <div className="flex justify-end">
                <button
                  onClick={handleProcess}
                  disabled={!rawData.trim()}
                  className="bg-[#0071e3] hover:bg-[#0077ED] disabled:opacity-50 disabled:hover:bg-[#0071e3] text-white px-8 py-3 rounded-full font-medium flex items-center justify-center transition-all shadow-[0_0_20px_rgba(0,113,227,0.4)] hover:shadow-[0_0_30px_rgba(0,113,227,0.7)]"
                >
                  <Upload className="w-5 h-5 mr-2" />
                  Processar Dados
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Buscar código, demanda, descrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-full pl-12 pr-6 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#0071e3]/50 backdrop-blur-md transition-all shadow-lg"
          />
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="flex bg-white/5 border border-white/10 rounded-full p-1 shadow-lg backdrop-blur-md">
            {['All', 'VMI 1', 'VMI 2', 'VMI 3'].map(vmi => (
              <button
                key={vmi}
                onClick={() => setFilterVMI(vmi)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${filterVMI === vmi ? 'bg-[#0071e3] text-white shadow-md' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
              >
                {vmi === 'All' ? 'Todos' : vmi}
              </button>
            ))}
          </div>

          <div className="flex bg-white/5 border border-white/10 rounded-full p-1 shadow-lg backdrop-blur-md hidden sm:flex">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-full transition-all ${viewMode === 'grid' ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-white'}`}
            >
              <GridIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-full transition-all ${viewMode === 'table' ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-white'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Display */}
      <div className="flex-1">
        {filteredData.length === 0 ? (
           <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
             <Layers className="w-16 h-16 text-zinc-600 mb-4" />
             <p className="text-zinc-400 font-medium">Nenhum dado importado ou correspondente aos filtros.</p>
           </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-12">
            {filteredData.map(item => (
              <div key={item.demand} className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-xl flex flex-col group hover:border-[#0071e3]/30 transition-colors">
                <div className="flex justify-between items-start mb-4">
                   <div>
                     <span className="inline-block px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-zinc-300 mb-2 border border-white/5">
                       {item.vmi}
                     </span>
                     <h4 className="text-xl font-mono text-white tracking-tight">{item.demand}</h4>
                   </div>
                   <div className="flex flex-col items-end">
                     <span className="text-xs text-rose-400 bg-rose-400/10 px-2 py-1 rounded border border-rose-400/20 uppercase tracking-widest font-bold mb-2">
                       {item.status}
                     </span>
                     {item.quantity > 1 && (
                       <span className="text-xs bg-[#0071e3]/20 text-[#0071e3] px-2 py-1 rounded font-bold border border-[#0071e3]/30">
                         QTDE: {item.quantity}
                       </span>
                     )}
                   </div>
                </div>

                <div className="flex-1 space-y-3">
                   <div className="flex gap-3 text-sm">
                     <span className="text-zinc-500 min-w-[50px]">Código</span>
                     <div className="flex items-center gap-2 group-hover:text-blue-200 transition-colors">
                       <span className="font-mono text-zinc-200">{item.code}</span>
                       <button onClick={() => copyToClipboard(item.code)} className="text-zinc-500 hover:text-white transition-colors" title="Copiar Código">
                         {copiedCode === item.code ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                       </button>
                     </div>
                   </div>
                   <div className="flex gap-3 text-sm">
                     <span className="text-zinc-500 min-w-[50px]">Desc.</span>
                     <p className="text-zinc-300 line-clamp-3">{item.desc}</p>
                   </div>
                </div>

                {item.quantity > 1 && (
                  <div className="mt-5 pt-5 border-t border-white/5">
                    <button 
                      onClick={() => toggleExpand(item.demand)}
                      className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-medium text-zinc-300 flex items-center justify-center transition-colors"
                    >
                      {expandedItems.has(item.demand) ? 'Ocultar Sub-itens' : `Expandir ${item.quantity} Itens`}
                      {expandedItems.has(item.demand) ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
                    </button>
                    
                    <AnimatePresence>
                      {expandedItems.has(item.demand) && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                           <div className="pt-4 space-y-3">
                             {item.subItems.map((sub, idx) => (
                               <div key={idx} className="bg-black/30 p-3 rounded-xl border border-white/5">
                                 <div className="flex items-center justify-between mb-1">
                                   <span className="font-mono text-xs text-blue-300 font-semibold">{sub.code}</span>
                                   <button onClick={() => copyToClipboard(sub.code)} className="text-zinc-500 hover:text-white transition-colors">
                                     {copiedCode === sub.code ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                   </button>
                                 </div>
                                 <p className="text-xs text-zinc-400">{sub.description}</p>
                               </div>
                             ))}
                           </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white/5 border border-white/10 rounded-3xl backdrop-blur-xl shadow-xl overflow-hidden mb-12">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-zinc-300">
                <thead className="bg-black/20 text-xs uppercase text-zinc-500 font-semibold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Demanda</th>
                    <th className="px-6 py-4">VMI</th>
                    <th className="px-6 py-4">Código / Material</th>
                    <th className="px-6 py-4">Descrição</th>
                    <th className="px-6 py-4">Status / Qtde</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredData.map((item) => (
                    <React.Fragment key={item.demand}>
                      <tr className="hover:bg-white/5 transition-colors group">
                        <td className="px-6 py-4 font-mono font-medium text-white">{item.demand}</td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 bg-white/10 rounded-md text-xs border border-white/5">{item.vmi}</span>
                        </td>
                        <td className="px-6 py-4">
                           <div className="flex items-center gap-2">
                             <span className="font-mono text-blue-200">{item.code}</span>
                             <button onClick={() => copyToClipboard(item.code)} className="text-zinc-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all">
                               {copiedCode === item.code ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                             </button>
                           </div>
                        </td>
                        <td className="px-6 py-4 truncate max-w-xs">{item.desc}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-rose-400 uppercase tracking-widest font-bold">
                              {item.status}
                            </span>
                            {item.quantity > 1 && (
                               <button 
                                 onClick={() => toggleExpand(item.demand)}
                                 className="flex items-center text-xs bg-[#0071e3]/20 hover:bg-[#0071e3]/30 text-[#0071e3] px-2 py-1 rounded font-bold border border-[#0071e3]/30 transition-colors"
                               >
                                 +{item.quantity} 
                                 {expandedItems.has(item.demand) ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
                               </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {expandedItems.has(item.demand) && item.quantity > 1 && (
                        <tr>
                          <td colSpan={5} className="bg-black/30 p-0">
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="px-10 py-4 space-y-2 border-l-4 border-[#0071e3]/50 ml-6 my-2">
                                {item.subItems.map((sub, idx) => (
                                  <div key={idx} className="flex gap-6 items-center text-sm">
                                    <div className="w-40 flex items-center justify-between font-mono text-zinc-400">
                                      {sub.code}
                                      <button onClick={() => copyToClipboard(sub.code)} className="text-zinc-600 hover:text-zinc-300">
                                        {copiedCode === sub.code ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                      </button>
                                    </div>
                                    <div className="text-zinc-500">{sub.description}</div>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
