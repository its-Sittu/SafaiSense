import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useBins } from '../context/BinContext';
import { ShieldAlert, Map } from 'lucide-react';

export const MapView: React.FC = () => {
  const { bins, darkMode, markAsCollected, collectors } = useBins();

  const [showOnlyCritical, setShowOnlyCritical] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const criticalBins = bins.filter((bin) => bin.status === 'critical').length;
  const warningBins = bins.filter((bin) => bin.status === 'warning').length;
  const activeBins = bins.length;

  // Center coordinate of Bhopal city
  const BHOPAL_COORDS: L.LatLngExpression = [23.2599, 77.4126];

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Create Leaflet Map Instance
    const map = L.map(mapContainerRef.current, {
      center: BHOPAL_COORDS,
      zoom: 13,
      zoomControl: true,
      attributionControl: false
    });

    mapRef.current = map;

    // Create layer group for dynamic markers
    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;

    // Attach custom event delegation for popup buttons
    const handlePopupClick = (e: any) => {
      const popupElement = e.popup.getElement();
      if (!popupElement) return;

      const collectBtn = popupElement.querySelector('.popup-collect-btn');
      if (collectBtn) {
        const binId = collectBtn.getAttribute('data-bin-id');
        if (binId) {
          markAsCollected(binId);
          map.closePopup();
        }
      }
    };

    map.on('popupopen', handlePopupClick);

    return () => {
      map.off('popupopen', handlePopupClick);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update Map Tile Layer based on Dark Mode state
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove existing tile layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    // Determine standard CartoDB Map Tiles based on styling theme
    const tileUrl = darkMode
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

    L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution: '&copy; CartoDB'
    }).addTo(map);
  }, [darkMode]);

  // Update dynamic markers when bins data changes or filter changes
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    // Clear old markers
    markersLayer.clearLayers();

    // Filter bins based on operator toggle
    const mapBins = showOnlyCritical ? bins.filter(b => b.status === 'critical') : bins;

    // Loop through filtered bins state and place markers
    mapBins.forEach((bin) => {
      let pinColor = '#10B981'; // Green
      let isCritical = false;
      let isWarning = false;

      if (bin.status === 'critical') {
        pinColor = '#EF4444'; // Red
        isCritical = true;
      } else if (bin.status === 'warning') {
        pinColor = '#F59E0B'; // Orange
        isWarning = true;
      }

      // Render custom 3D locator pin containing tail and fill % directly
      const markerIcon = L.divIcon({
        className: 'custom-map-pin-wrapper',
        html: `
          <div class="relative flex flex-col items-center cursor-pointer select-none">
            
            <!-- Dual ripple glowing sonar warning rings for critical alarms -->
            ${isCritical ? `
              <div class="absolute -top-1 w-10 h-10 rounded-full animate-sonar" style="background-color: ${pinColor}; opacity: 0.4;"></div>
              <div class="absolute -top-1 w-8 h-8 rounded-full animate-ping" style="background-color: ${pinColor}; opacity: 0.2;"></div>
            ` : ''}

            <!-- Pulsing breathing ring for warning alarms -->
            ${isWarning ? `
              <div class="absolute -top-0.5 w-7 h-7 rounded-full animate-pulse" style="background-color: ${pinColor}; opacity: 0.25;"></div>
            ` : ''}

            <!-- 3D circular pin body -->
            <div class="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 shadow-xl flex items-center justify-center text-[10px] font-black text-white relative z-10 transition-transform duration-200 hover:scale-110" 
                 style="background-color: ${pinColor}; box-shadow: 0 4px 10px rgba(0,0,0,0.3), 0 0 10px ${pinColor}30;">
              ${bin.fillLevel}%
            </div>

            <!-- Locator tail pointing to Bhopal coordinates -->
            <div class="w-2.5 h-2.5 -mt-1.5 rotate-45 relative z-0 border-r border-b border-white dark:border-slate-900" 
                 style="background-color: ${pinColor};"></div>

          </div>
        `,
        iconSize: [40, 48],
        iconAnchor: [20, 36] // Anchor at the tail tip
      });

      // Find collector name if assigned
      const collector = collectors.find(c => c.collectorId === bin.collectorId);
      const collectorText = collector ? collector.name : 'Unassigned';

      // Custom rich control-room styled popup HTML template
      const popupHtml = `
        <div class="w-56 p-4 rounded-xl font-sans select-none bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-2">
            <span class="text-[10px] font-extrabold px-2 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 mono">${bin.binId}</span>
            <span class="text-[10px] font-black uppercase ${
              bin.status === 'critical' ? 'text-rose-500' : bin.status === 'warning' ? 'text-amber-500' : 'text-emerald-500'
            }">${bin.status}</span>
          </div>
          
          <div class="mt-2.5">
            <h4 class="font-extrabold text-sm text-slate-800 dark:text-white leading-tight">${bin.area}</h4>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">${bin.zone} &bull; Capacity: ${bin.capacity}</p>
          </div>

          <!-- Mini Fill level visual progress bar inside popup -->
          <div class="mt-3.5 bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500" 
                 style="width: ${bin.fillLevel}%; background-color: ${pinColor};"></div>
          </div>
          <div class="flex justify-between items-center text-[10px] font-bold text-slate-500 mt-1.5 mono">
            <span>Fill level:</span>
            <span class="text-slate-800 dark:text-slate-200 font-black">${bin.fillLevel}%</span>
          </div>

          <div class="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1 text-[11px]">
            <div class="flex justify-between">
              <span class="text-slate-400">Driver:</span>
              <span class="font-bold text-slate-700 dark:text-slate-300">${collectorText}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-400">Last Collected:</span>
              <span class="font-semibold text-slate-700 dark:text-slate-300">${new Date(bin.lastCollected).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
            </div>
          </div>

          <!-- Mark Collected direct Action button -->
          <button 
            data-bin-id="${bin.binId}"
            class="popup-collect-btn mt-4 w-full cursor-pointer py-1.5 px-3 rounded-lg text-[11px] font-bold text-white bg-slate-900 dark:bg-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-100 transition-all duration-200 shadow-sm flex items-center justify-center gap-1.5"
          >
            Mark as Collected
          </button>
        </div>
      `;

      // Create Leaflet Marker
      L.marker([bin.lat, bin.lng], { icon: markerIcon })
        .addTo(markersLayer)
        .bindPopup(popupHtml, {
          closeButton: false,
          minWidth: 224,
          maxWidth: 224,
          offset: [0, -25] // Adjust offset for 3D marker tail height
        });
    });

  }, [bins, collectors, showOnlyCritical]);

  return (
    <div className="relative w-full h-[450px] sm:h-[500px] rounded-[28px] overflow-hidden border border-slate-200/80 bg-gradient-to-br from-slate-50 via-white to-emerald-50 shadow-[0_18px_45px_-18px_rgba(15,23,42,0.35)] dark:border-slate-800 dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950/20 transition-all duration-300">
      {/* Subtle background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.08),transparent_20%)] pointer-events-none" />

      {/* Dynamic Leaflet DOM */}
      <div ref={mapContainerRef} className="relative z-0 w-full h-full" />

      {/* Top-left network summary */}
      <div className="absolute left-4 top-4 z-[1000] rounded-2xl border border-white/70 bg-white/85 p-3.5 shadow-xl backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/85">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
            <Map className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500">
              Waste network
            </p>
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-white">
              Bhopal GIS Live
            </h4>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            {activeBins} bins
          </span>
          <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-700 dark:text-amber-300">
            {warningBins} warning
          </span>
          <span className="rounded-full bg-rose-500/10 px-2.5 py-1 text-[10px] font-bold text-rose-700 dark:text-rose-300">
            {criticalBins} critical
          </span>
        </div>
      </div>
      
      {/* Absolute top-right Overlay: Interactive legend & filters panel */}
      <div className="absolute right-4 top-4 z-[1000] max-w-[230px] rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-2xl backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/90">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2 dark:border-slate-800/80">
          <Map className="h-4 w-4 text-emerald-500" />
          <span className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-800 dark:text-white">
            GIS Live Legend
          </span>
        </div>

        {/* Legend status indicators */}
        <div className="mt-3 space-y-2 text-[10px] font-bold text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444] animate-pulse"></span>
            <span>Critical (&gt;85%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]"></span>
            <span>Warning (60-85%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]"></span>
            <span>Stable (&lt;60%)</span>
          </div>
        </div>

        {/* Live Map Alarm Filter Switch */}
        <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800/80">
          <button
            onClick={() => setShowOnlyCritical(!showOnlyCritical)}
            className={`w-full rounded-xl border px-3 py-2 text-[10px] font-black uppercase tracking-[0.22em] transition-all duration-200 ${
              showOnlyCritical
                ? 'border-rose-500 bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <span className="flex items-center justify-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" />
              {showOnlyCritical ? 'Show All Bins' : 'Isolate Critical'}
            </span>
          </button>
        </div>
      </div>

      {/* Coordinate & GIS Status pill */}
      <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/90 px-3.5 py-2 text-[9px] font-extrabold uppercase tracking-[0.26em] text-slate-500 shadow-md backdrop-blur-md pointer-events-none dark:border-slate-800/80 dark:bg-slate-900/90 dark:text-slate-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
        <span>Centered Bhopal &bull; 23.2599° N, 77.4126° E</span>
      </div>
    </div>
  );
};
