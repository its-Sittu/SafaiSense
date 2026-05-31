import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

export interface Bin {
  binId: string;
  area: string;
  zone: string;
  fillLevel: number;
  capacity: string;
  lat: number;
  lng: number;
  lastCollected: string;
  collectorId: string | null;
  status: 'critical' | 'warning' | 'ok';
}

export interface Collector {
  collectorId: string;
  name: string;
  zone: string;
  status: 'On duty' | 'Off duty';
  phone: string;
}

export interface AlertLog {
  id: string;
  binId: string;
  area: string;
  fillLevel: number;
  timestamp: string;
  type: 'critical' | 'dispatched' | 'collected';
  message: string;
}

interface BinContextType {
  bins: Bin[];
  collectors: Collector[];
  alerts: AlertLog[];
  darkMode: boolean;
  lastUpdated: Date;
  secondsToRefresh: number;
  toggleDarkMode: () => void;
  markAsCollected: (binId: string) => void;
  dispatchCollector: (binId: string, collectorId: string) => void;
  toggleCollectorStatus: (collectorId: string) => void;
  addManualAlert: (message: string, type: 'critical' | 'dispatched' | 'collected') => void;
  triggerRefreshNow: () => void;
}

const BinContext = createContext<BinContextType | undefined>(undefined);

// Initial Bins in Bhopal
const initialBins: Bin[] = [
  { binId: "B-01", area: "MP Nagar", zone: "Zone 1", fillLevel: 94, capacity: "120L", lat: 23.2317, lng: 77.4323, lastCollected: "2026-05-31T14:30:00", collectorId: "C-01", status: "critical" },
  { binId: "B-02", area: "New Market", zone: "Zone 2", fillLevel: 75, capacity: "120L", lat: 23.2435, lng: 77.4026, lastCollected: "2026-05-31T12:15:00", collectorId: null, status: "warning" },
  { binId: "B-03", area: "Arera Colony", zone: "Zone 3", fillLevel: 42, capacity: "150L", lat: 23.2104, lng: 77.4294, lastCollected: "2026-05-31T10:00:00", collectorId: null, status: "ok" },
  { binId: "B-04", area: "TT Nagar", zone: "Zone 2", fillLevel: 88, capacity: "120L", lat: 23.2505, lng: 77.3995, lastCollected: "2026-05-31T15:45:00", collectorId: "C-02", status: "critical" },
  { binId: "B-05", area: "Kolar Road", zone: "Zone 4", fillLevel: 55, capacity: "200L", lat: 23.1782, lng: 77.4116, lastCollected: "2026-05-31T09:30:00", collectorId: null, status: "ok" },
  { binId: "B-06", area: "Habibganj", zone: "Zone 1", fillLevel: 91, capacity: "150L", lat: 23.2201, lng: 77.4388, lastCollected: "2026-05-31T16:00:00", collectorId: null, status: "critical" },
  { binId: "B-07", area: "Govindpura", zone: "Zone 5", fillLevel: 68, capacity: "240L", lat: 23.2589, lng: 77.4612, lastCollected: "2026-05-30T17:00:00", collectorId: null, status: "warning" },
  { binId: "B-08", area: "Shahpura", zone: "Zone 3", fillLevel: 25, capacity: "120L", lat: 23.1952, lng: 77.4265, lastCollected: "2026-05-31T08:15:00", collectorId: null, status: "ok" },
  { binId: "B-09", area: "Bairagarh", zone: "Zone 6", fillLevel: 82, capacity: "200L", lat: 23.2711, lng: 77.3204, lastCollected: "2026-05-31T11:45:00", collectorId: null, status: "warning" },
  { binId: "B-10", area: "Karond", zone: "Zone 7", fillLevel: 30, capacity: "150L", lat: 23.3032, lng: 77.4098, lastCollected: "2026-05-31T07:30:00", collectorId: null, status: "ok" },
  { binId: "B-11", area: "Misrod", zone: "Zone 4", fillLevel: 15, capacity: "150L", lat: 23.1698, lng: 77.4721, lastCollected: "2026-05-31T06:00:00", collectorId: null, status: "ok" },
  { binId: "B-12", area: "Ratibad", zone: "Zone 8", fillLevel: 86, capacity: "120L", lat: 23.1915, lng: 77.3409, lastCollected: "2026-05-30T15:20:00", collectorId: null, status: "critical" }
];

// Initial Collectors
const initialCollectors: Collector[] = [
  { collectorId: "C-01", name: "Rajesh Kumar", zone: "Zone 1", status: "On duty", phone: "+91 98765-43210" },
  { collectorId: "C-02", name: "Anil Sharma", zone: "Zone 2", status: "On duty", phone: "+91 98765-43211" },
  { collectorId: "C-03", name: "Sunita Bai", zone: "Zone 3", status: "On duty", phone: "+91 98765-43212" },
  { collectorId: "C-04", name: "Manoj Patel", zone: "Zone 4", status: "Off duty", phone: "+91 98765-43213" },
  { collectorId: "C-05", name: "Vikas Yadav", zone: "Zone 5", status: "On duty", phone: "+91 98765-43214" },
  { collectorId: "C-06", name: "Preeti Verma", zone: "Zone 6", status: "On duty", phone: "+91 98765-43215" }
];

// Initial Alarm History
const initialAlerts: AlertLog[] = [
  { id: "A-01", binId: "B-01", area: "MP Nagar", fillLevel: 94, timestamp: "2026-05-31T18:45:00+05:30", type: "critical", message: "Dustbin B-01 (MP Nagar) crossed critical threshold: 94% full!" },
  { id: "A-02", binId: "B-06", area: "Habibganj", fillLevel: 91, timestamp: "2026-05-31T18:52:00+05:30", type: "critical", message: "Dustbin B-06 (Habibganj) crossed critical threshold: 91% full!" },
  { id: "A-03", binId: "B-04", area: "TT Nagar", fillLevel: 88, timestamp: "2026-05-31T19:05:00+05:30", type: "dispatched", message: "Collector Anil Sharma dispatched to Dustbin B-04 (TT Nagar)" },
  { id: "A-04", binId: "B-12", area: "Ratibad", fillLevel: 86, timestamp: "2026-05-31T19:10:00+05:30", type: "critical", message: "Dustbin B-12 (Ratibad) crossed critical threshold: 86% full!" }
];

// Helper to play synthesized beep sound when a bin goes critical
const playCriticalSound = () => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // First high beep
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(987.77, audioCtx.currentTime); // B5
    gain1.gain.setValueAtTime(0.0, audioCtx.currentTime);
    gain1.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + 0.05);
    gain1.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    osc1.start();
    osc1.stop(audioCtx.currentTime + 0.35);

    // Second double alert beep slightly delayed
    setTimeout(() => {
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1318.51, audioCtx.currentTime); // E6
      gain2.gain.setValueAtTime(0.0, audioCtx.currentTime);
      gain2.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.start();
      osc2.stop(audioCtx.currentTime + 0.4);
    }, 150);

  } catch (e) {
    console.log("Audio play blocked by browser autoplay policy until user interaction.", e);
  }
};

export const BinProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bins, setBins] = useState<Bin[]>(initialBins);
  const [collectors, setCollectors] = useState<Collector[]>(initialCollectors);
  const [alerts, setAlerts] = useState<AlertLog[]>(initialAlerts);
  const [darkMode, setDarkMode] = useState<boolean>(true); // Default to Dark Mode command-room aesthetic
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [secondsToRefresh, setSecondsToRefresh] = useState<number>(30);

  // Synchronize dark class on document element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  // Action: Mark as Collected (Reset fillLevel to 0%)
  const markAsCollected = (binId: string) => {
    setBins(prevBins => prevBins.map(bin => {
      if (bin.binId === binId) {
        const updatedBin: Bin = {
          ...bin,
          fillLevel: 0,
          status: 'ok',
          collectorId: null,
          lastCollected: new Date().toISOString()
        };
        
        // Push to notification logs
        const newLog: AlertLog = {
          id: `A-${Date.now()}`,
          binId: binId,
          area: bin.area,
          fillLevel: 0,
          timestamp: new Date().toISOString(),
          type: 'collected',
          message: `Dustbin ${bin.binId} (${bin.area}) has been marked as collected and reset.`
        };
        setAlerts(prev => [newLog, ...prev]);

        return updatedBin;
      }
      return bin;
    }));
  };

  // Action: Dispatch Collector to Bin
  const dispatchCollector = (binId: string, collectorId: string) => {
    const collectorName = collectors.find(c => c.collectorId === collectorId)?.name || "Collector";
    
    setBins(prevBins => prevBins.map(bin => {
      if (bin.binId === binId) {
        const updatedBin: Bin = {
          ...bin,
          collectorId: collectorId
        };

        // Push to notification logs
        const newLog: AlertLog = {
          id: `A-${Date.now()}`,
          binId: binId,
          area: bin.area,
          fillLevel: bin.fillLevel,
          timestamp: new Date().toISOString(),
          type: 'dispatched',
          message: `Collector ${collectorName} dispatched to Dustbin ${bin.binId} (${bin.area})`
        };
        setAlerts(prev => [newLog, ...prev]);

        return updatedBin;
      }
      return bin;
    }));
  };

  // Action: Toggle Duty Status for Collectors
  const toggleCollectorStatus = (collectorId: string) => {
    setCollectors(prev => prev.map(c => {
      if (c.collectorId === collectorId) {
        return {
          ...c,
          status: c.status === 'On duty' ? 'Off duty' : 'On duty'
        };
      }
      return c;
    }));
  };

  // Action: Add manual notifications
  const addManualAlert = (message: string, type: 'critical' | 'dispatched' | 'collected') => {
    const newLog: AlertLog = {
      id: `A-${Date.now()}`,
      binId: "SYSTEM",
      area: "Bhopal",
      fillLevel: 0,
      timestamp: new Date().toISOString(),
      type,
      message
    };
    setAlerts(prev => [newLog, ...prev]);
  };

  // Ref to hold bins state for the simulation interval
  const binsRef = useRef(bins);
  binsRef.current = bins;

  // Simulator Routine
  const runSimulationUpdate = () => {
    let playedAlert = false;
    
    setBins(currentBins => {
      const updated = currentBins.map(bin => {
        // Only randomly update ~30% of the bins during any given 30s cycle
        if (Math.random() > 0.4) return bin;

        // Change level by a random increment (-10% to +15%)
        const delta = Math.floor(Math.random() * 26) - 10;
        let newLevel = Math.max(0, Math.min(100, bin.fillLevel + delta));

        // If bin was collected, let it start climbing again
        if (bin.fillLevel === 0) {
          newLevel = Math.floor(Math.random() * 20) + 5;
        }

        let newStatus: 'critical' | 'warning' | 'ok' = 'ok';
        if (newLevel > 85) newStatus = 'critical';
        else if (newLevel >= 60) newStatus = 'warning';

        // Trigger alert notifications and beep sound if it CROSSES into critical (>85%) from a lower state
        if (newStatus === 'critical' && bin.fillLevel <= 85) {
          playedAlert = true;
          
          // Trigger alarm log asynchronously
          setTimeout(() => {
            const newLog: AlertLog = {
              id: `A-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              binId: bin.binId,
              area: bin.area,
              fillLevel: newLevel,
              timestamp: new Date().toISOString(),
              type: 'critical',
              message: `SENSOR ALERT: Dustbin ${bin.binId} (${bin.area}) has exceeded 85% capacity! Current fill level: ${newLevel}%`
            };
            setAlerts(prev => [newLog, ...prev]);
          }, 50);
        }

        return {
          ...bin,
          fillLevel: newLevel,
          status: newStatus
        };
      });

      return updated;
    });

    if (playedAlert) {
      playCriticalSound();
    }

    setLastUpdated(new Date());
  };

  const triggerRefreshNow = () => {
    runSimulationUpdate();
    setSecondsToRefresh(30);
  };

  // Timer Tick Countdowns (Every 1 second)
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsToRefresh(prev => {
        if (prev <= 1) {
          // Simulation cycle trigger
          runSimulationUpdate();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <BinContext.Provider value={{
      bins,
      collectors,
      alerts,
      darkMode,
      lastUpdated,
      secondsToRefresh,
      toggleDarkMode,
      markAsCollected,
      dispatchCollector,
      toggleCollectorStatus,
      addManualAlert,
      triggerRefreshNow
    }}>
      {children}
    </BinContext.Provider>
  );
};

export const useBins = () => {
  const context = useContext(BinContext);
  if (!context) {
    throw new Error('useBins must be used within a BinProvider');
  }
  return context;
};
