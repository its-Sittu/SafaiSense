import React from 'react';
import { useBins } from '../context/BinContext';
import { Phone, MapPin, ToggleLeft, ToggleRight, ListTodo } from 'lucide-react';

export const Collectors: React.FC = () => {
  const { collectors, bins, toggleCollectorStatus } = useBins();

  return (

    <div className="space-y-6 animate-fadeIn pb-12 select-none">
      {/* Header telemetry titles */}
      <div>
        <h2 className="font-extrabold text-2xl text-slate-800 dark:text-white tracking-tight leading-none">
          Waste Collection Operators
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
          Manage BMC field staff, toggle active duty status, and audit live transit assignments
        </p>
      </div>

      {/* Grid structure of Collectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {collectors.map(c => {
          // Find bins assigned to this collector
          const assignedBins = bins.filter(b => b.collectorId === c.collectorId);
          const onDuty = c.status === 'On duty';

          return (
            <div
              key={c.collectorId}
              className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm transition-all duration-300 flex flex-col justify-between ${
                onDuty 
                  ? 'border-slate-200 dark:border-slate-800' 
                  : 'border-slate-100 dark:border-slate-900/60 bg-slate-50/30 dark:bg-slate-900/20 opacity-75'
              }`}
            >
              {/* Header: Driver Name, Duty Indicator & Toggle switch */}
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {/* User profile abbreviation */}
                    <div className={`w-10 h-10 rounded-xl font-bold flex items-center justify-center shadow-sm ${
                      onDuty
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                        : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-600'
                    }`}>
                      {c.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800 dark:text-white leading-tight">
                        {c.name}
                      </h3>
                      <span className="text-[10px] font-black uppercase text-slate-400 mono block mt-0.5">
                        {c.collectorId}
                      </span>
                    </div>
                  </div>

                  {/* Duty status toggle button */}
                  <button
                    onClick={() => toggleCollectorStatus(c.collectorId)}
                    className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer active:scale-95 transition-all"
                    title={onDuty ? "Set Off Duty" : "Set On Duty"}
                  >
                    {onDuty ? (
                      <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <span className="text-[10px] font-bold uppercase tracking-wider">Active</span>
                        <ToggleRight className="w-8 h-8" />
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-slate-400">
                        <span className="text-[10px] font-bold uppercase tracking-wider">Offline</span>
                        <ToggleLeft className="w-8 h-8" />
                      </div>
                    )}
                  </button>
                </div>

                {/* Operator Details row: Phone and assigned zone */}
                <div className="mt-5 space-y-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>Assigned Zone: <span className="font-bold text-slate-800 dark:text-white">{c.zone}</span></span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span className="mono">{c.phone}</span>
                  </div>
                </div>
              </div>

              {/* Bottom: Transit assignments */}
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                <div className="flex items-center gap-1.5 text-slate-400 uppercase text-[10px] font-black tracking-wider mb-3">
                  <ListTodo className="w-3.5 h-3.5" />
                  <span>Assigned Containers ({assignedBins.length})</span>
                </div>

                {assignedBins.length === 0 ? (
                  <div className="bg-slate-50 dark:bg-slate-900/40 rounded-xl p-3.5 text-center text-[11px] font-bold text-slate-400">
                    No active collection dispatches
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {assignedBins.map(bin => {
                      let levelColor = 'bg-emerald-500';
                      let textColor = 'text-emerald-600 dark:text-emerald-400';
                      if (bin.status === 'critical') {
                        levelColor = 'bg-rose-500';
                        textColor = 'text-rose-600 dark:text-rose-400';
                      } else if (bin.status === 'warning') {
                        levelColor = 'bg-amber-500';
                        textColor = 'text-amber-600 dark:text-amber-500';
                      }

                      return (
                        <div
                          key={bin.binId}
                          className="bg-slate-50 dark:bg-slate-900/40 rounded-xl p-3 border border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs transition-all hover:bg-slate-100/50"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-500 mono">{bin.binId}</span>
                              <span className="font-extrabold text-slate-800 dark:text-slate-200 truncate block max-w-[120px]">{bin.area}</span>
                            </div>
                            
                            {/* Capacity bar */}
                            <div className="mt-2 w-32 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${levelColor}`}
                                style={{ width: `${bin.fillLevel}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex flex-col items-end flex-shrink-0 text-right">
                            <span className={`font-black mono ${textColor}`}>{bin.fillLevel}%</span>
                            <span className="text-[9px] text-slate-400 mt-0.5 font-bold uppercase">{bin.status}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
