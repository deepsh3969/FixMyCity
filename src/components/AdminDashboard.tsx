import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Users, Clock, CheckCircle2, ChevronDown, MapPin, Filter, Activity, AlertTriangle, Image as ImageIcon, Map as MapIcon, Layers, Download, UploadCloud, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';
import ComplaintCard from './ComplaintCard';

// Custom Heatmap Component for React-Leaflet
function HeatmapLayer({ points }: { points: [number, number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (!(L as any).heatLayer) return;

    const heat = (L as any).heatLayer(points, {
      radius: 25,
      blur: 15,
      maxZoom: 15,
      max: 1.0,
      gradient: { 0.4: 'blue', 0.6: 'cyan', 0.7: 'lime', 0.8: 'yellow', 1.0: 'red' }
    }).addTo(map);

    return () => {
      map.removeLayer(heat);
    };
  }, [map, points]);

  return null;
}

function ResolutionModal({ complaint, onClose, onResolve }: { complaint: any, onClose: () => void, onResolve: (photoUrl: string, aiVerificationResult?: any) => Promise<void> }) {
  const [photoUrl, setPhotoUrl] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
        setError('');
        setVerificationResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const useMockPhoto = () => {
    const photos = [
      'https://images.unsplash.com/photo-1590496180352-78d91c784860?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1621252179027-920f04e1bc2b?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1514924013411-cbf25faa35bb?auto=format&fit=crop&q=80&w=800'
    ];
    const randPhoto = photos[Math.floor(Math.random() * photos.length)];
    setPhotoUrl(randPhoto);
    setError('');
    setVerificationResult(null);
  };

  const verifyAndSubmit = async () => {
    setVerifying(true);
    setError('');
    try {
        await onResolve(photoUrl);
        onClose();
    } catch(e: any) {
        // AI Verification Failed
        setError(e.message || 'Verification Failed');
    } finally {
        setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">Verify Resolution</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">&times;</button>
        </div>
        <div className="p-6 space-y-6">
            <div className="flex gap-4">
                <div className="flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 block">Before</span>
                    <img src={complaint.photoUrl} alt="Before" className="w-full h-32 object-cover rounded-lg border border-slate-200 dark:border-slate-700" />
                </div>
                <div className="flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 block">After (Proof)</span>
                    {photoUrl ? (
                        <div className="relative group">
                            <img src={photoUrl} alt="After" className="w-full h-32 object-cover rounded-lg border border-emerald-500" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                                <button onClick={() => setPhotoUrl('')} className="bg-white text-rose-600 px-3 py-1 rounded text-xs font-bold shadow">Change</button>
                            </div>
                        </div>
                    ) : (
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-center p-2">
                            <UploadCloud className="w-6 h-6 text-slate-400 mb-1" />
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Upload Fixed Photo</span>
                            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                        </label>
                    )}
                </div>
            </div>

            {!photoUrl && (
                <button onClick={useMockPhoto} className="text-xs font-bold text-blue-600 hover:underline w-full text-center">Use Demo Resolution Photo</button>
            )}

            {error && (
                <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                        <h4 className="font-bold text-rose-800 text-sm">AI Scan Failed</h4>
                        <p className="text-rose-600 text-xs mt-1 leading-relaxed">{error}</p>
                    </div>
                </div>
            )}

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button onClick={onClose} disabled={verifying} className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 text-sm transition-colors">Cancel</button>
                <button 
                    onClick={verifyAndSubmit} 
                    disabled={!photoUrl || verifying}
                    className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-sm shadow-sm transition-colors disabled:opacity-50"
                >
                    {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    {verifying ? 'AI Verifying...' : 'Mark as Resolved'}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard({ user }: { user: any }) {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    try {
      const data = await api.getComplaints();
      setComplaints(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string, dept?: string, afterPhoto?: string) => {
    try {
      const updates: any = { status };
      if (dept) updates.assignedDepartment = dept;
      if (afterPhoto) updates.afterRepairPhotoUrl = afterPhoto;
      
      await api.updateComplaintStatus(id, updates);
      loadComplaints();
    } catch (e) {
      alert("Failed to update status");
    }
  };

  const simulateResolveWithPhoto = (id: string) => {
    // Provide a random realistic 'fixed' photo from unsplash
    const photos = [
      'https://images.unsplash.com/photo-1590496180352-78d91c784860?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1621252179027-920f04e1bc2b?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1514924013411-cbf25faa35bb?auto=format&fit=crop&q=80&w=800'
    ];
    const randPhoto = photos[Math.floor(Math.random() * photos.length)];
    updateStatus(id, 'Resolved', undefined, randPhoto);
  };

  const exportData = () => {
    const headers = ['ID', 'Category', 'Status', 'Ward', 'Assigned Dept', 'Submitted Date', 'SLA Due Date', 'Description'];
    const rows = complaints.map(c => [
      c._id,
      c.category,
      c.status,
      c.ward,
      c.assignedDepartment || '',
      new Date(c.createdAt).toLocaleDateString(),
      new Date(c.slaDueDate).toLocaleDateString(),
      `"${(c.description || '').replace(/"/g, '""')}"`
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(',') + "\n"
        + rows.map(e => e.join(",")).join("\n");
        
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `kdmc_complaints_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredComplaints = filter === 'All' ? complaints : complaints.filter(c => c.status === filter);
  
  // Prepare heatmap points (lat, lng, intensity)
  // Higher intensity for unresolved issues
  const heatmapPoints = complaints.map(c => {
    const intensity = c.status === 'Resolved' ? 0.2 : (c.status === 'In Progress' ? 0.6 : 1.0);
    return [c.location.coordinates[1], c.location.coordinates[0], intensity] as [number, number, number];
  });

  const stats = [
    { label: 'Total Reports', value: complaints.length, icon: LayoutDashboard, color: 'text-blue-600', bg: 'bg-blue-100', border: 'border-blue-200' },
    { label: 'Pending Triage', value: complaints.filter(c => c.status === 'Submitted').length, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-100', border: 'border-rose-200' },
    { label: 'In Progress', value: complaints.filter(c => c.status === 'Assigned' || c.status === 'In Progress').length, icon: Activity, color: 'text-amber-600', bg: 'bg-amber-100', border: 'border-amber-200' },
    { label: 'Resolved (30d)', value: complaints.filter(c => c.status === 'Resolved').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-100', border: 'border-emerald-200' },
  ];



  const getColumns = () => {
    const cols = {
      'Submitted': [] as any[],
      'Assigned': [] as any[],
      'In Progress': [] as any[],
      'Resolved': [] as any[],
      'SLA Breached': [] as any[]
    };
    
    complaints.forEach(c => {
      const now = new Date().getTime();
      const due = new Date(c.slaDueDate).getTime();
      if (c.status !== 'Resolved' && due < now) {
        cols['SLA Breached'].push(c);
      } else {
        cols[c.status as keyof typeof cols]?.push(c);
      }
    });
    
    return cols;
  };

  const columns = getColumns();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Triage Command Center</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">KDMC Ward Management & SLA Tracking</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={exportData} className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-semibold transition-colors shadow-sm">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <span className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg text-sm font-semibold border border-emerald-200 dark:border-emerald-800">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            System Online
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className={`bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border ${s.border.replace('border-', 'border-').replace('200', '200 dark:border-slate-800')} flex items-center gap-4 transition-all hover:shadow-md`}>
            <div className={`p-3.5 rounded-xl ${s.bg} ${s.color}`}>
              <s.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{s.label}</p>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-8 h-auto lg:h-[700px]">
        <div className="flex-1 bg-slate-100 dark:bg-slate-950 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
            <h3 className="font-bold text-slate-900 dark:text-white text-lg">Active Workflow (Kanban)</h3>
          </div>
          
          <div className="flex-1 overflow-x-auto p-4 flex gap-4 items-start h-full">
            {Object.entries(columns).map(([colName, items]) => (
              <div key={colName} className="flex-none w-80 flex flex-col h-full bg-slate-200/50 dark:bg-slate-900/50 rounded-xl">
                <div className="p-3 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-700 dark:text-slate-300 flex justify-between items-center bg-white/50 dark:bg-slate-800/50 rounded-t-xl">
                  {colName}
                  <span className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-xs py-0.5 px-2 rounded-full">{items.length}</span>
                </div>
                <div className="p-2 space-y-3 overflow-y-auto flex-1 custom-scrollbar">
                  {items.map(c => (
                    <ComplaintCard
                      key={c._id}
                      complaint={c}
                      user={user}
                      onUpdate={loadComplaints}
                      layout="vertical"
                      actionPanel={
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 w-full">
                          {c.status === 'Submitted' ? (
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Assign To</label>
                              <select 
                                className="w-full text-xs font-semibold rounded-md border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 py-1.5 px-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 cursor-pointer text-slate-700 dark:text-slate-200"
                                onChange={(e) => updateStatus(c._id, 'Assigned', e.target.value)}
                                defaultValue=""
                              >
                                <option value="" disabled>Select Dept...</option>
                                <option value="Road Works">Road Works</option>
                                <option value="Sanitation">Sanitation</option>
                                <option value="Electrical">Electrical</option>
                                <option value="Water Supply">Water Dept</option>
                              </select>
                            </div>
                          ) : c.status === 'Assigned' ? (
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-slate-400 uppercase block">{c.assignedDepartment}</span>
                              <button 
                                onClick={() => updateStatus(c._id, 'In Progress')} 
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-1.5 px-3 rounded-md transition-colors shadow-sm"
                              >
                                Dispatch Crew
                              </button>
                            </div>
                          ) : c.status === 'In Progress' ? (
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-slate-400 uppercase block">{c.assignedDepartment} working</span>
                              <button 
                                onClick={() => setResolvingId(c._id)} 
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-1.5 px-3 rounded-md transition-colors shadow-sm flex items-center justify-center gap-1"
                              >
                                <ImageIcon className="w-3 h-3" /> Mark Fixed
                              </button>
                            </div>
                          ) : (
                            <div className="text-center">
                              <span className="text-xs font-bold text-emerald-600 block mb-1">Issue Closed</span>
                              {c.afterRepairPhotoUrl && (
                                <a href={c.afterRepairPhotoUrl} target="_blank" rel="noreferrer" className="text-[10px] font-semibold text-blue-600 hover:underline inline-flex items-center gap-1">
                                  View Proof <ImageIcon className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      }
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full lg:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col shrink-0">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex justify-between items-center">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-lg">
              <MapPin className="w-5 h-5 text-blue-600" />
              Live Spatial Overview
            </h3>
            <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-lg p-1 border border-slate-200 dark:border-slate-800 shadow-sm">
              <button
                onClick={() => setShowHeatmap(false)}
                className={`px-3 py-1 text-xs font-bold rounded-md flex items-center gap-1.5 transition-colors ${!showHeatmap ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                <MapIcon className="w-3.5 h-3.5" /> Points
              </button>
              <button
                onClick={() => setShowHeatmap(true)}
                className={`px-3 py-1 text-xs font-bold rounded-md flex items-center gap-1.5 transition-colors ${showHeatmap ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                <Layers className="w-3.5 h-3.5" /> Heatmap
              </button>
            </div>
          </div>
          <div className="flex-1 relative z-0 bg-slate-900">
            <MapContainer center={[19.2403, 73.1305]} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              
              {showHeatmap && <HeatmapLayer points={heatmapPoints} />}

              {!showHeatmap && complaints.map(c => {
                const isUrgent = c.status === 'Submitted' || c.status === 'Assigned';
                const color = c.status === 'Resolved' ? '#10b981' : c.status === 'In Progress' ? '#f59e0b' : '#ef4444';
                return (
                  <CircleMarker 
                    key={c._id} 
                    center={[c.location.coordinates[1], c.location.coordinates[0]]}
                    radius={isUrgent ? 8 : 6}
                    pathOptions={{ color, fillColor: color, fillOpacity: 0.7, weight: 2 }}
                  >
                    <Popup className="rounded-xl">
                      <div className="p-1 min-w-[150px]">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{c.ward}</span>
                        <h4 className="font-bold text-slate-900 my-1">{c.category}</h4>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100">{c.status}</span>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>
      </div>
      {resolvingId && (
        <ResolutionModal 
          complaint={complaints.find(c => c._id === resolvingId)} 
          onClose={() => setResolvingId(null)}
          onResolve={async (photoUrl) => {
             await updateStatus(resolvingId, 'Resolved', undefined, photoUrl);
          }}
        />
      )}
    </div>
  );
}
