import React, { useState } from 'react';
import { useBins } from '../context/BinContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';
import { ArrowDownAZ, HelpCircle, CheckCircle, Database } from 'lucide-react';

export const Analytics: React.FC = () => {
  const { bins, collectors, markAsCollected } = useBins();
  const [searchTerm, setSearchTerm] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');

  // 1. Data Prep for Pie Chart: Count by status
  const criticalCount = bins.filter(b => b.status === 'critical').length;
  const warningCount = bins.filter(b => b.status === 'warning').length;
  const okCount = bins.filter(b => b.status === 'ok').length;

  const pieData = [
    { name: 'Critical (>85%)', value: criticalCount, color: '#EF4444' }, // Rose/Red
    { name: 'Warning (60-85%)', value: warningCount, color: '#F59E0B' }, // Amber/Orange
    { name: 'Stable (<60%)', value: okCount, color: '#10B981' }      // Emerald/Green
  ].filter(d => d.value > 0);

  // 2. Data Prep for Bar Chart: Avg fill level per area
  const areaDataMap: Record<string, { total: number; count: number }> = {};
  bins.forEach(bin => {
    if (!areaDataMap[bin.area]) {
      areaDataMap[bin.area] = { total: 0, count: 0 };
    }
    areaDataMap[bin.area].total += bin.fillLevel;
    areaDataMap[bin.area].count += 1;
  });

  const barData = Object.keys(areaDataMap).map(area => ({
    name: area,
    'Average Fill %': Math.round(areaDataMap[area].total / areaDataMap[area].count)
  })).sort((a, b) => b['Average Fill %'] - a['Average Fill %']);

  // 3. Data Prep for Line Chart: Historical 7-day average trends (simulation)
  const lineData = [
    { day: 'Mon', 'BMC Avg %': 48, 'Target Ceiling': 60 },
    { day: 'Tue', 'BMC Avg %': 52, 'Target Ceiling': 60 },
    { day: 'Wed', 'BMC Avg %': 61, 'Target Ceiling': 60 },
    { day: 'Thu', 'BMC Avg %': 50, 'Target Ceiling': 60 },
    { day: 'Fri', 'BMC Avg %': 42, 'Target Ceiling': 60 },
    { day: 'Sat', 'BMC Avg %': 55, 'Target Ceiling': 60 },
    { day: 'Sun', 'BMC Avg %': 59, 'Target Ceiling': 60 }
  ];

  // 4. Data Prep for Master Sorted Table: sort by fill level descending
  const sortedBins = [...bins].sort((a, b) => b.fillLevel - a.fillLevel);

  // Filter sorted bins
  const filteredBins = sortedBins.filter(bin => {
    const matchesSearch = bin.area.toLowerCase().includes(searchTerm.toLowerCase()) || bin.binId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesZone = zoneFilter === 'all' || bin.zone === zoneFilter;
    return matchesSearch && matchesZone;
  });

  // Extract unique zones for filter list
  const uniqueZones = Array.from(new Set(bins.map(b => b.zone))).sort();

  return (
    <div className="space-y-6 animate-fadeIn pb-12 select-none">
      {/* Header and Subtitles */}
      <div>
        <h2 className="font-extrabold text-2xl text-slate-800 dark:text-white tracking-tight leading-none">
          Data &amp; Predictive Analytics
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
          Detailed metrics, capacity fill trends, and historical solid waste volume ratios
        </p>
      </div>

      {/* Analytics Charts Panel Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart: Status Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-sm lg:h-[350px]">
          <div>
            <h3 className="font-extrabold text-sm text-slate-700 dark:text-slate-300 leading-none">
              Bin Status Distribution
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Active load division ratios across monitored nodes
            </p>
          </div>

          <div className="h-44 w-full flex items-center justify-center mt-4">
            {pieData.length === 0 ? (
              <div className="text-center text-xs text-slate-400 font-semibold flex flex-col items-center gap-1.5">
                <HelpCircle className="w-8 h-8 text-slate-300" />
                <span>No active bin metrics to render</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '8px', 
                      fontSize: '11px',
                      background: 'rgb(30, 41, 59)', 
                      color: 'white',
                      border: 'none'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Pie Legends */}
          <div className="flex flex-wrap justify-center gap-3.5 mt-2.5">
            {pieData.map(entry => (
              <div key={entry.name} className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
                <span>{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart: Volume levels per neighborhood */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm lg:col-span-2 lg:h-[350px] flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-sm text-slate-700 dark:text-slate-300 leading-none">
              Average Fill Level per Neighborhood
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Top waste generation neighborhoods sorted from highest average fill percentage
            </p>
          </div>

          <div className="h-[230px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData.slice(0, 7)} margin={{ left: -20, right: 10, top: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
                  contentStyle={{
                    borderRadius: '8px',
                    fontSize: '11px',
                    background: 'rgb(30, 41, 59)',
                    color: 'white',
                    border: 'none'
                  }}
                />
                <Bar dataKey="Average Fill %" radius={[4, 4, 0, 0]}>
                  {barData.slice(0, 7).map((entry, index) => {
                    const level = entry['Average Fill %'];
                    let barColor = '#10B981'; // Green
                    if (level > 85) barColor = '#EF4444'; // Red
                    else if (level >= 60) barColor = '#F59E0B'; // Orange
                    return <Cell key={`cell-${index}`} fill={barColor} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Line Chart: Weekly Volume average trend */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div>
          <h3 className="font-extrabold text-sm text-slate-700 dark:text-slate-300 leading-none">
            Solid Waste Generation Trend (Last 7 Days)
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            Weekly average sensor readings compared against the municipal capacity ceiling guideline
          </p>
        </div>

        <div className="h-[220px] w-full mt-5">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ left: -20, right: 10, top: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} tickLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  fontSize: '11px',
                  background: 'rgb(30, 41, 59)',
                  color: 'white',
                  border: 'none'
                }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
              <Line type="monotone" dataKey="BMC Avg %" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="Target Ceiling" stroke="#EF4444" strokeWidth={2} strokeDasharray="5 5" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Master Data Table */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <ArrowDownAZ className="w-4 h-4 text-slate-400" />
              <span>Master Telemetry Log</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
              Sort and audit solid waste levels (Sorted by Fill Percentage descending by default)
            </p>
          </div>

          {/* Search and Filters row */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Input Search box */}
            <input
              type="text"
              placeholder="Search Area / ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-slate-400 dark:focus:ring-slate-600 w-full sm:w-44"
            />
            {/* Zone Filter selector */}
            <select
              value={zoneFilter}
              onChange={e => setZoneFilter(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer w-full sm:w-32"
            >
              <option value="all">All Zones</option>
              {uniqueZones.map(z => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Master Table Grid */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs select-none">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 uppercase tracking-wider font-extrabold text-[10px]">
                  <th className="py-3 px-5">ID</th>
                  <th className="py-3 px-5">Neighborhood</th>
                  <th className="py-3 px-5">Zone</th>
                  <th className="py-3 px-5">Capacity</th>
                  <th className="py-3 px-5 text-right">Fill Level</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5">Assigned Transitor</th>
                  <th className="py-3 px-5">Last Collected</th>
                  <th className="py-3 px-5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                {filteredBins.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 font-semibold">
                      <div className="flex flex-col items-center gap-1.5">
                        <Database className="w-10 h-10 text-slate-200 dark:text-slate-800" />
                        <span>No telemetry records match filters</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredBins.map((bin) => {
                    const collector = collectors.find(c => c.collectorId === bin.collectorId);
                    
                    let levelColor = 'text-emerald-600 dark:text-emerald-400';
                    let dotColor = 'bg-emerald-500';
                    if (bin.status === 'critical') {
                      levelColor = 'text-rose-600 dark:text-rose-400 font-extrabold';
                      dotColor = 'bg-rose-500';
                    } else if (bin.status === 'warning') {
                      levelColor = 'text-amber-600 dark:text-amber-500';
                      dotColor = 'bg-amber-500';
                    }

                    return (
                      <tr key={bin.binId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300 transition-colors">
                        <td className="py-3.5 px-5 font-black uppercase text-slate-500 dark:text-slate-400 mono">
                          {bin.binId}
                        </td>
                        <td className="py-3.5 px-5 font-bold text-slate-800 dark:text-white">
                          {bin.area}
                        </td>
                        <td className="py-3.5 px-5 text-slate-500 dark:text-slate-400">
                          {bin.zone}
                        </td>
                        <td className="py-3.5 px-5 font-semibold text-slate-400 dark:text-slate-500">
                          {bin.capacity}
                        </td>
                        <td className={`py-3.5 px-5 text-right font-bold mono ${levelColor}`}>
                          {bin.fillLevel}%
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="flex items-center gap-1.5 uppercase font-bold text-[10px]">
                            <span className={`h-1.5 w-1.5 rounded-full ${dotColor} ${bin.status === 'critical' ? 'animate-ping' : ''}`}></span>
                            <span>{bin.status}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-5 font-semibold">
                          {collector ? (
                            <span className="text-slate-800 dark:text-slate-200 font-bold">{collector.name}</span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500 font-normal">Unassigned</span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-slate-500 dark:text-slate-400 font-medium">
                          {new Date(bin.lastCollected).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          <span className="text-[10px] block opacity-70">
                            {new Date(bin.lastCollected).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-center">
                          <button
                            onClick={() => markAsCollected(bin.binId)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-all cursor-pointer inline-flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800"
                            title="Mark Collected & Reset"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
