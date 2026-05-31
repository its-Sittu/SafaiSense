import { useState } from 'react';
import { BinProvider } from './context/BinContext';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Analytics } from './pages/Analytics';
import { Collectors } from './pages/Collectors';

function AppContent() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200 command-grid">
      {/* Navigation Sidebar Panel */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />


      {/* Main Contents Cockpit Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Control Bar Status header */}
        <header className="h-16 border-b border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 flex items-center justify-between px-8 flex-shrink-0 transition-colors duration-200 z-10 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
              Central Command Room Node (Bhopal City)
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-bold text-slate-400 dark:text-slate-500">
            <span>BMC SWMS v1.2</span>
            <span>&bull;</span>
            <span className="mono">{new Date().toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </div>
        </header>

        {/* Scrollable Viewport container */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'analytics' && <Analytics />}
          {activeTab === 'collectors' && <Collectors />}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BinProvider>
      <AppContent />
    </BinProvider>
  );
}
