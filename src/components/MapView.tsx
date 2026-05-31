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
    <div className="relative w-full h-[450px] sm:h-[500px] rounded-3xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800/80 dark:border-emerald-500/10 shadow-slate-200/50 dark:shadow-emerald-500/5 transition-all duration-300">
      
      {/* Dynamic Leaflet DOM */}
      <div ref={mapContainerRef} className="w-full h-full" />
      
      {/* Absolute top-right Overlay: Interactive legend & filters panel */}
      <div className="absolute top-4 right-4 z-[1000] bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/85 dark:border-slate-800/90 p-4 rounded-2xl shadow-xl flex flex-col gap-3 max-w-[210px] transition-all duration-300 select-none">
        
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-2">
          <Map className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-wider">
            GIS Live Legend
          </span>
        </div>

        {/* Legend status indicators */}
        <div className="space-y-1.5 text-[10px] font-bold text-slate-500 dark:text-slate-400">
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
        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-2.5 mt-1">
          <button
            onClick={() => setShowOnlyCritical(!showOnlyCritical)}
            className={`w-full py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-sm border flex items-center justify-center gap-1.5 ${
              showOnlyCritical
                ? 'bg-rose-500 text-white border-rose-600 shadow-rose-500/20'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/80 hover:bg-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{showOnlyCritical ? "Show All Bins" : "Isolate Critical"}</span>
          </button>
        </div>

      </div>

      {/* Coordinate & GIS Status pill */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md dark:bg-slate-900/90 text-slate-500 dark:text-slate-400 px-3.5 py-2 rounded-xl text-[9px] font-extrabold border border-slate-200 dark:border-slate-800/80 z-10 shadow-md pointer-events-none select-none tracking-wider uppercase flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
        <span>Centered Bhopal &bull; 23.2599° N, 77.4126° E</span>
      </div>

    </div>
  );
};
