import React from 'react';
import { useBins } from '../context/BinContext';
import { AlertOctagon, ArrowRight } from 'lucide-react';

export const AlertBanner: React.FC = () => {
  const { bins } = useBins();
  
  // Find critical bins (>85% fillLevel)
  const criticalBins = bins.filter(b => b.status === 'critical');

  if (criticalBins.length === 0) return null;

  // Group critical bin names
  const criticalAreas = Array.from(new Set(criticalBins.map(b => b.area))).join(', ');

  return (
    <div className="bg-rose-50 border border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse-slow shadow-sm">
      <div className="flex items-start sm:items-center gap-4">
        {/* Warning Icon Badge */}
        <div className="p-3 bg-rose-500 rounded-xl text-white shadow-lg shadow-rose-500/20 flex-shrink-0 animate-bounce">
          <AlertOctagon className="w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-rose-600 dark:bg-rose-400 animate-ping"></span>
            <h2 className="font-extrabold text-sm text-rose-800 dark:text-rose-300 uppercase tracking-wider">
              Critical Waste Alarms ({criticalBins.length})
            </h2>
          </div>
          <p className="text-sm font-semibold text-rose-700 dark:text-rose-400 mt-1">
            Immediate collection required in: <span className="font-bold underline decoration-wavy decoration-rose-500">{criticalAreas}</span>. Bins exceeding 85% capacity.
          </p>
        </div>
      </div>
      
      {/* Quick Action Info helper */}
      <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-bold bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-900/30 px-3.5 py-2 rounded-xl self-start sm:self-auto flex-shrink-0 shadow-sm">
        <span>Dispatch drivers below</span>
        <ArrowRight className="w-3.5 h-3.5 animate-bounce-horizontal" />
      </div>
    </div>
  );
};
