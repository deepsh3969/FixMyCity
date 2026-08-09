import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, MapPin, Clock, CheckCircle2, AlertCircle, ArrowRight, Activity, CalendarDays, Maximize2 } from 'lucide-react';
import { api } from '../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import ComplaintCard from '../components/ComplaintCard';
import { useLanguage } from '../components/LanguageContext';

// Fix leafet marker icon issue
// @ts-ignore
import iconUrl from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
// @ts-ignore
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

export default function CitizenDashboard({ user }: { user: any }) {
  const { t } = useLanguage();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    try {
      const data = await api.getComplaints({ citizenId: user._id });
      setComplaints(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'Submitted': return <AlertCircle className="w-4 h-4 text-slate-500" />;
      case 'Assigned': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'In Progress': return <Activity className="w-4 h-4 text-amber-500" />;
      case 'Resolved': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      default: return null;
    }
  };



  const activeComplaints = complaints.filter(c => c.status !== 'Resolved').length;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Hero Header Section */}
      <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="absolute inset-0 z-0 opacity-[0.03] dark:opacity-10"
             style={{ backgroundImage: 'radial-gradient(#2563eb 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
        </div>
        <div className="relative z-10 px-6 py-8 sm:px-8 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{t('citizen.dashboard')}</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm max-w-lg leading-relaxed">
              {t('citizen.subtitle')} You have <span className="font-semibold text-slate-900 dark:text-white">{activeComplaints} {t('citizen.active')}</span>.
            </p>
          </div>
          <Link 
            to="/report" 
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-semibold shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            <PlusCircle className="w-5 h-5" />
            {t('citizen.report_new')}
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Reports Feed Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              {t('citizen.activity_feed')}
            </h3>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 h-48 animate-pulse flex gap-4">
                  <div className="w-48 h-full bg-slate-100 rounded-xl"></div>
                  <div className="flex-1 space-y-4 py-2">
                    <div className="h-4 bg-slate-100 rounded w-1/4"></div>
                    <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-100 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : complaints.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-slate-200 flex flex-col items-center">
              <div className="w-20 h-20 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mb-6 shadow-inner">
                <MapPin className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">No issues reported yet</h3>
              <p className="text-slate-500 mt-2 max-w-sm">Help improve KDMC by snapping photos of potholes, garbage, or broken lights.</p>
              <Link to="/report" className="mt-6 inline-flex items-center text-blue-600 font-semibold hover:text-blue-700">
                Start your first report <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {complaints.map(c => (
                <ComplaintCard
                  key={c._id}
                  complaint={c}
                  user={user}
                  onUpdate={loadComplaints}
                />
              ))}
            </div>
          )}
        </div>

        {/* Map Column */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col h-[600px] sticky top-24">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              {t('citizen.community_map')}
            </h3>
            <button className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors">
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 relative z-0 bg-slate-100 dark:bg-slate-900">
            <MapContainer center={[19.2403, 73.1305]} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              />
              {complaints.map(c => (
                <Marker key={c._id} position={[c.location.coordinates[1], c.location.coordinates[0]]}>
                  <Popup className="rounded-xl">
                    <div className="p-1 min-w-[150px]">
                      <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{c.category}</span>
                      <p className="font-semibold text-slate-900 mt-0.5 mb-2 leading-tight">{c.description?.slice(0,40)}...</p>
                      <div className="flex items-center gap-1.5 text-xs">
                        {getStatusIcon(c.status)} <span className="font-medium text-slate-600">{c.status}</span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
