import React, { useState } from 'react';
import { useBins } from '../context/BinContext';
import { MapView } from '../components/MapView';
import { BinCard } from '../components/BinCard';
import { AlertBanner } from '../components/AlertBanner';
import { 
  Database, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw, 
  Bell, 
  Activity, 
  Radio, 
  TrendingUp, 
  Truck, 
  CheckCircle2 
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { bins, alerts, secondsToRefresh, lastUpdated, triggerRefreshNow } = useBins();
  const [filterStatus, setFilterStatus] = useState<'all' | 'critical' | 'warning' | 'ok'>('all');

  // Compute summary stats
  const totalBins = bins.length;
  const criticalBins = bins.filter(b => b.status === 'critical');
  const warningBins = bins.filter(b => b.status === 'warning');
  const okBins = bins.filter(b => b.status === 'ok');

  // Filtered bins
  const filteredBins = bins.filter(b => {
    if (filterStatus === 'all') return true;
    return b.status === filterStatus;
  });

  // Calculate sync progress percentage (30s countdown)
  const syncProgress = ((30 - secondsToRefresh) / 30) * 100;

  // Format time helper
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12 select-none">
      
      {/* 1. TOP PREMIUM CONTROL BAR (Live Diagnostics & Network Health) */}
      <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col lg:flex-row items-center justify-between gap-4 shadow-sm transition-all duration-300">
        
        {/* Telemetry Brand Details */}
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="bg-slate-100 dark:bg-slate-800 p-2.5 rounded-xl text-slate-700 dark:text-slate-300 flex-shrink-0 animate-pulse">
            <Radio className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                GIS System Telemetry
              </span>
            </div>
            <h2 className="font-extrabold text-lg text-slate-800 dark:text-white tracking-tight leading-none mt-1">
              Bhopal Municipal Corporation Cockpit
            </h2>
          </div>
        </div>

        {/* Live System Diagnostics (Simulated control panel elements) */}
        <div className="flex flex-wrap items-center gap-4 lg:gap-8 w-full lg:w-auto text-[11px] font-bold text-slate-500 dark:text-slate-400 border-t lg:border-t-0 border-slate-100 dark:border-slate-800/80 pt-3 lg:pt-0 justify-around">
          
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <div>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none">BMC Feed</p>
              <p className="text-slate-800 dark:text-slate-200 mt-0.5 leading-none">Secure &amp; Secure</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-indigo-500" />
            <div>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none">Active Fleet</p>
              <p className="text-slate-800 dark:text-slate-200 mt-0.5 leading-none">4 Trucks En Route</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-500" />
            <div>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none">Load Index</p>
              <p className="text-slate-800 dark:text-slate-200 mt-0.5 leading-none">62% Daily Avg</p>
            </div>
          </div>

        </div>

        {/* Sync Progress capsule */}
        <div className="flex items-center gap-3 w-full lg:w-auto bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/80 px-4 py-2 rounded-xl">
          <div className="flex-1 lg:flex-none">
            <div className="flex justify-between items-center text-[10px] font-bold mb-1">
              <span className="text-slate-400">SENSOR HEARTBEAT</span>
              <span className="text-emerald-500 mono ml-2">{secondsToRefresh}s</span>
            </div>
            
            {/* Linear visual sync bar */}
            <div className="w-full lg:w-28 bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 rounded-full transition-all duration-1000 ease-linear"
                style={{ width: `${syncProgress}%` }}
              />
            </div>
          </div>

          <button
            onClick={triggerRefreshNow}
            className="p-1.5 rounded-lg bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all duration-200 cursor-pointer shadow-sm border border-slate-200 dark:border-slate-700 hover:scale-105 active:scale-95"
            title={`Last synced at ${formatTime(lastUpdated)}. Click to pull fresh telemetry.`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${secondsToRefresh === 30 ? 'animate-spin' : ''}`} />
          </button>
        </div>

      </div>

      {/* 2. ENTERPRISE TELEMETRY SUMMARY CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Monitored Bins */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">
                Monitored Nodes
              </p>
              <p className="text-2xl font-black text-slate-800 dark:text-white mt-2 mono">
                {totalBins}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400">
              <Database className="w-5 h-5" />
            </div>
          </div>
          {/* Custom glowing bottom slide indicator */}
          <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 to-blue-500 transform scale-x-100 transition-transform duration-300" />
        </div>

        {/* Card 2: Critical Bins */}
        <div className={`bg-white dark:bg-slate-900 border p-5 rounded-2xl shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300 ${
          criticalBins.length > 0
            ? 'border-rose-500/20 dark:border-rose-500/10 ring-1 ring-rose-500/5 bg-rose-50/5 dark:bg-rose-950/5'
            : 'border-slate-200/80 dark:border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">
                Critical (&gt;85%)
              </p>
              <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-2 mono">
                {criticalBins.length}
              </p>
            </div>
            <div className={`p-3.5 rounded-xl ${
              criticalBins.length > 0
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20 animate-pulse'
                : 'bg-rose-50 dark:bg-rose-950/20 text-rose-500'
            }`}>
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          {/* Custom glowing bottom slide indicator */}
          <div className="absolute bottom-0 inset-x-0 h-1 bg-rose-500 transform scale-x-100 transition-transform duration-300 shadow-[0_0_10px_#EF4444]" />
        </div>

        {/* Card 3: Warning Bins */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">
                Warning (60-85%)
              </p>
              <p className="text-2xl font-black text-amber-600 dark:text-amber-500 mt-2 mono">
                {warningBins.length}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-500">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          {/* Custom glowing bottom slide indicator */}
          <div className="absolute bottom-0 inset-x-0 h-1 bg-amber-500 transform scale-x-100 transition-transform duration-300" />
        </div>

        {/* Card 4: OK Bins */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">
                Stable (&lt;60%)
              </p>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2 mono">
                {okBins.length}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          {/* Custom glowing bottom slide indicator */}
          <div className="absolute bottom-0 inset-x-0 h-1 bg-emerald-500 transform scale-x-100 transition-transform duration-300" />
        </div>

      </div>

      {/* Red Alert Banner (lists critical neighborhoods) */}
      <AlertBanner />

      {/* 3. GIS CENTER & ALARM NOTIFICATION SPLIT */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left GIS Screen map */}
        <div className="xl:col-span-2 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <h3 className="font-extrabold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Geographic Information System (GIS) Stream
              </h3>
            </div>
            <span className="text-[10px] font-black text-slate-400 bg-slate-100 dark:bg-slate-800/80 dark:text-slate-500 px-2.5 py-1 rounded-lg uppercase tracking-wide">
              Live Bhopal Coordinates
            </span>
          </div>
          
          <MapView />
        </div>

        {/* Right Alarm Logger feed */}
        <div className="space-y-3.5 flex flex-col h-full">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-slate-400" />
              <span>Alarm Notification Log</span>
            </h3>
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping"></span>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl flex-1 flex flex-col justify-between overflow-hidden shadow-sm h-[400px] sm:h-[450px] transition-all duration-300">
            {/* Alarm notifications container */}
            <div className="p-4 space-y-3.5 overflow-y-auto flex-1 max-h-[385px]">
              {alerts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6">
                  <Database className="w-10 h-10 text-slate-200 dark:text-slate-800/60 mb-2.5" />
                  <p className="text-xs font-bold text-slate-500">Telemetry Feed Quiet</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-[200px] leading-tight">
                    BMC waste sensors show all areas are stable. Wait for automated ticks.
                  </p>
                </div>
              ) : (
                alerts.map((alert) => {
                  let alertBorder = 'border-l-4 border-l-slate-400';
                  let AlertIcon = Database;
                  let iconColor = 'text-slate-500';

                  if (alert.type === 'critical') {
                    alertBorder = 'border-l-4 border-l-rose-500';
                    AlertIcon = ShieldAlert;
                    iconColor = 'text-rose-500';
                  } else if (alert.type === 'dispatched') {
                    alertBorder = 'border-l-4 border-l-amber-500';
                    AlertIcon = Truck;
                    iconColor = 'text-amber-500';
                  } else if (alert.type === 'collected') {
                    alertBorder = 'border-l-4 border-l-emerald-500';
                    AlertIcon = CheckCircle2;
                    iconColor = 'text-emerald-500';
                  }

                  return (
                    <div
                      key={alert.id}
                      className={`p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/30 flex items-start gap-3 transition-all duration-200 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 shadow-sm ${alertBorder}`}
                    >
                      <div className={`p-2 rounded-lg bg-white dark:bg-slate-800/80 shadow-sm flex-shrink-0 mt-0.5 ${iconColor}`}>
                        <AlertIcon className="w-4 h-4" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                          {alert.message}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider mono">
                          <span>{new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                          <span>&bull;</span>
                          <span>{alert.area}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            
            {/* Footer diagnostic logs overlay */}
            <div className="p-3 border-t border-slate-150 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <span>Automatic telemetry active</span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-emerald-600 dark:text-emerald-400">Node Sync Active</span>
              </span>
            </div>

          </div>
        </div>

      </div>

      {/* 4. MASTER FILTERABLE DUSTBINS GRID */}
      <div className="space-y-4 pt-6">
        
        {/* Section title & segment filters bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800/60 pb-4">
          <div>
            <h3 className="font-extrabold text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Bhopal Sensor Inventory Telemetry
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 font-medium">
              Monitor active fill telemetry coefficients on each node
            </p>
          </div>

          {/* Premium capsule segment tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-200/60 dark:bg-slate-900/60 p-1 rounded-xl self-start sm:self-auto border border-slate-300/30 dark:border-slate-800/80 shadow-inner">
            {(['all', 'critical', 'warning', 'ok'] as const).map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 uppercase tracking-wide cursor-pointer select-none ${
                  filterStatus === s
                    ? 'bg-white text-slate-900 dark:bg-slate-800 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Cards list */}
        {filteredBins.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-inner">
            <Database className="w-12 h-12 text-slate-350 dark:text-slate-800 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
              No matching dustbins found
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
              Select a different filter option to show active sensors.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBins.map(bin => (
              <BinCard key={bin.binId} bin={bin} />
            ))}
          </div>
        )}

      </div>

    </div>
  );
};
