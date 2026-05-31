import React, { useState } from 'react';
import { useBins } from '../context/BinContext';
import type { Bin } from '../context/BinContext';
import { Truck, CheckCircle, Clock, Database, ChevronDown } from 'lucide-react';


interface BinCardProps {
  bin: Bin;
}

export const BinCard: React.FC<BinCardProps> = ({ bin }) => {
  const { collectors, dispatchCollector, markAsCollected } = useBins();
  const [showDispatchMenu, setShowDispatchMenu] = useState(false);

  // Filter on-duty collectors
  const onDutyCollectors = collectors.filter(c => c.status === 'On duty');
  const assignedCollector = collectors.find(c => c.collectorId === bin.collectorId);

  // Determine status styles
  let statusColor = 'emerald';
  let statusText = 'OK';
  if (bin.status === 'critical') {
    statusColor = 'rose';
    statusText = 'Critical';
  } else if (bin.status === 'warning') {
    statusColor = 'amber';
    statusText = 'Warning';
  }

  // Formatting date helper
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return isoString;
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch (e) {
      return isoString;
    }
  };

  return (
    <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700/80 transition-all duration-300 flex flex-col justify-between ${
      bin.status === 'critical' ? 'ring-1 ring-rose-500/10' : ''
    }`}>
      {/* Header telemetry: ID, Status, live pulse */}
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold px-2 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 mono uppercase tracking-wider">
              {bin.binId}
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {bin.zone}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {bin.status === 'critical' && (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
            )}
            <span className={`text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
              statusColor === 'rose' 
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
                : statusColor === 'amber'
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400'
                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
            }`}>
              {statusText}
            </span>
          </div>
        </div>

        {/* Area Name & Capacity */}
        <div className="mt-2.5 flex items-baseline justify-between">
          <h3 className="font-extrabold text-base text-slate-800 dark:text-white tracking-tight">
            {bin.area}
          </h3>
          <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            <Database className="w-3 h-3" />
            <span>{bin.capacity}</span>
          </div>
        </div>

        {/* Cylinder Animation and Telemetry Row */}
        <div className="mt-5 flex gap-5 items-center">
          {/* Cylinder Liquid Visual */}
          <div className="w-16 h-28 flex-shrink-0 flex items-end justify-center relative cylinder-container">
            {/* 3D Cylinder Shape */}
            <div className="w-12 h-24 border-2 border-slate-300 dark:border-slate-700 rounded-2xl relative overflow-hidden bg-slate-50 dark:bg-slate-950 shadow-inner flex flex-col justify-end">
              {/* Fill indicator fluid bar */}
              <div 
                className={`w-full relative transition-all duration-1000 ease-out flex flex-col justify-end`}
                style={{ height: `${bin.fillLevel}%` }}
              >
                {/* Simulated Wave overlay to mimic liquid volume level */}
                <div className={`absolute top-0 left-0 right-0 h-2 -mt-1 opacity-70 animate-wave ${
                  statusColor === 'rose' ? 'bg-rose-400' : statusColor === 'amber' ? 'bg-amber-400' : 'bg-emerald-400'
                }`} />
                
                {/* Primary volume block */}
                <div className={`w-full h-full ${
                  statusColor === 'rose' ? 'bg-gradient-to-t from-rose-600 to-rose-500' : statusColor === 'amber' ? 'bg-gradient-to-t from-amber-600 to-amber-500' : 'bg-gradient-to-t from-emerald-600 to-emerald-500'
                }`} />
              </div>

              {/* Glossy Reflection overlay */}
              <div className="absolute inset-y-0 left-1 w-1 bg-white/10 dark:bg-white/5 rounded-full" />
              <div className="absolute inset-y-0 right-1 w-1.5 bg-black/5 dark:bg-black/20 rounded-full" />
            </div>
            
            {/* Visual Float Percentage Overlay */}
            <div className="absolute -bottom-2 bg-slate-900 text-white dark:bg-white dark:text-slate-950 px-2 py-0.5 rounded-md text-[10px] font-black shadow-md mono">
              {bin.fillLevel}%
            </div>
          </div>

          {/* Telemetry data side list */}
          <div className="flex-1 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span>Collected:</span>
            </div>
            <div className="pl-5 text-slate-800 dark:text-slate-200 font-semibold -mt-1 leading-tight">
              {formatTime(bin.lastCollected)} <span className="text-[10px] font-normal text-slate-500">({formatDate(bin.lastCollected)})</span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
              <Truck className="w-3.5 h-3.5" />
              <span>Collector:</span>
            </div>
            <div className={`pl-5 font-bold -mt-1 leading-tight ${assignedCollector ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
              {assignedCollector ? assignedCollector.name : 'Unassigned'}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Dispatch & Collection Buttons */}
      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex flex-col gap-2 relative">
        <div className="flex gap-2">
          {/* Dispatch button - ONLY valid for critical or unassigned bins */}
          <div className="relative flex-1">
            <button
              onClick={() => setShowDispatchMenu(!showDispatchMenu)}
              disabled={bin.status !== 'critical' && !!bin.collectorId}
              className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                bin.collectorId
                  ? 'bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-800'
                  : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 shadow-sm'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>{bin.collectorId ? 'Change Driver' : 'Dispatch'}</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {/* Custom Interactive Dropdown Menu */}
            {showDispatchMenu && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-20 py-1.5 overflow-hidden max-h-40 overflow-y-auto">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 px-3 py-1 font-bold uppercase tracking-wider">
                  Select On-Duty Collector
                </p>
                {onDutyCollectors.length === 0 ? (
                  <div className="text-[11px] text-rose-500 px-3 py-2 font-semibold">
                    No collectors are currently on duty!
                  </div>
                ) : (
                  onDutyCollectors.map(c => (
                    <button
                      key={c.collectorId}
                      onClick={() => {
                        dispatchCollector(bin.binId, c.collectorId);
                        setShowDispatchMenu(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-between cursor-pointer ${
                        bin.collectorId === c.collectorId ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/10' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span>{c.name} ({c.zone})</span>
                      {bin.collectorId === c.collectorId && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Mark as Collected Action (reset to 0%) */}
          <button
            onClick={() => markAsCollected(bin.binId)}
            className="flex items-center justify-center p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/80 transition-all duration-200 cursor-pointer"
            title="Reset fill level to 0%"
          >
            <CheckCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
