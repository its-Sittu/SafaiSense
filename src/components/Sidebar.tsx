import React from 'react';
import { useBins } from '../context/BinContext';
import { LayoutDashboard, BarChart3, Users, Moon, Sun, ShieldAlert, Trash2 } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { darkMode, toggleDarkMode, bins } = useBins();
  const criticalCount = bins.filter(b => b.status === 'critical').length;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'collectors', label: 'Collectors', icon: Users },
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 dark:bg-slate-900 dark:border-slate-800/80 flex flex-col justify-between h-screen sticky top-0 transition-colors duration-300 z-30 shadow-sm select-none">
      <div className="flex flex-col flex-1">
        
        {/* BMC Header Corporate Branding */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800/60 flex items-center gap-3">
          <div className="bg-emerald-600 dark:bg-emerald-500 p-2.5 rounded-xl text-white shadow-lg shadow-emerald-500/20 border border-emerald-500/10">
            <Trash2 className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              <h1 className="font-extrabold text-sm text-slate-800 dark:text-white tracking-wider uppercase leading-none">
                BMC SafaiSense
              </h1>
            </div>
            <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 uppercase font-black tracking-wider leading-none">
              Solid Waste Cockpit
            </p>
          </div>
        </div>

        {/* Dynamic Navigation list with neon indicators & hover slides */}
        <nav className="flex-1 px-3 py-6 space-y-1.5">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer relative group overflow-hidden ${
                  isActive
                    ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-md'
                    : 'text-slate-500 hover:bg-slate-150/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-white hover:translate-x-1'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-emerald-500' : 'text-slate-400'}`} />
                  <span className="tracking-wide">{item.label}</span>
                </div>

                {/* Micro Neon indicator bar for active tabs */}
                {isActive && (
                  <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-emerald-500 rounded-full" />
                )}

                {item.id === 'dashboard' && criticalCount > 0 && (
                  <span className="flex items-center justify-center min-w-5 h-5 px-1.5 text-[9px] font-black text-white bg-rose-500 rounded-full animate-pulse shadow-sm">
                    {criticalCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Operator & Theme panel */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/40">
        
        {/* Dynamic Urgent Alarm Alert capsule */}
        {criticalCount > 0 && (
          <div className="mb-4 bg-rose-500/5 dark:bg-rose-500/10 border border-rose-500/10 dark:border-rose-500/20 rounded-xl p-3 flex items-start gap-2.5 shadow-sm">
            <ShieldAlert className="w-4 h-4 text-rose-500 flex-shrink-0 animate-bounce mt-0.5" />
            <div>
              <p className="text-[10px] font-black text-rose-700 dark:text-rose-400 uppercase tracking-wider leading-none">
                Emergency Dispatch
              </p>
              <p className="text-[9px] text-rose-600/80 dark:text-rose-400/70 mt-1 leading-tight font-medium">
                {criticalCount} critical bin{criticalCount > 1 ? 's' : ''} require immediate clearing routes.
              </p>
            </div>
          </div>
        )}

        {/* User Card & Light/Dark toggler */}
        <div className="flex items-center justify-between gap-2 mt-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-xs font-black shadow-sm uppercase tracking-wider">
              OP
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                BMC Operator
              </p>
              <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-wider mt-0.5 leading-none">
                System Live
              </p>
            </div>
          </div>
          
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200 cursor-pointer shadow-sm border border-slate-200 dark:border-slate-700"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>

      </div>
    </aside>
  );
};
