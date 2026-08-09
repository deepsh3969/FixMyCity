import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, MapPin, AlignLeft, CheckCircle2, ChevronRight, ChevronLeft, Loader2, UploadCloud, Map, AlertTriangle, ShieldCheck, ThumbsUp } from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from './LanguageContext';

const categories = ['Potholes', 'Garbage', 'Water Leakage', 'Broken Street Lights', 'Other'];

export default function CitizenReportForm({ user }: { user: any }) {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [duplicateId, setDuplicateId] = useState<string | null>(null);
  const [aiError, setAiError] = useState<{ reason: string, verification: any } | null>(null);
  
  const [formData, setFormData] = useState({
    photoUrl: '',
    location: { type: 'Point', coordinates: [73.1305, 19.2403] }, // default Kalyan
    ward: 'Ward A', // Simulating auto-detected ward
    category: '',
    description: ''
  });

  const checkDupesAndNext = async () => {
    setCheckingDuplicate(true);
    try {
      const res = await api.checkDuplicates(formData.location);
      if (res.duplicateFound) {
        setDuplicateId(res.duplicateId);
      } else {
        setDuplicateId(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCheckingDuplicate(false);
      setStep(3);
    }
  };

  const nextStep = () => {
      if (step === 2) {
          checkDupesAndNext();
      } else {
          setStep(s => Math.min(4, s + 1));
      }
  };
  const prevStep = () => setStep(s => Math.max(1, s - 1));

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, photoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const useMockPhoto = () => {
    setFormData({ ...formData, photoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=800' });
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setFormData({
          ...formData,
          location: { type: 'Point', coordinates: [pos.coords.longitude, pos.coords.latitude] }
        });
      }, () => {
        alert(language === 'en' ? "Unable to get location. Using default KDMC coordinates." : "स्थान मिळविण्यास अक्षम. डीफॉल्ट KDMC समन्वय वापरत आहे.");
      });
    }
  };

  const submitForm = async () => {
    setLoading(true);
    setAiError(null);
    try {
      await api.createComplaint({
        ...formData,
        citizenId: user._id
      });
      setStep(5); // Success step
    } catch (e: any) {
      console.error(e);
      // Try to parse the error if it contains AI verification details
      // The API currently just throws a message, let's update it to handle JSON error strings if needed, 
      // but for now we'll just set it as a string
      setAiError({ reason: e.message, verification: null });
    } finally {
      setLoading(false);
    }
  };

  const handleUpvoteDuplicate = async () => {
      if (!duplicateId) return;
      setLoading(true);
      try {
          await api.upvoteComplaint(duplicateId);
          setStep(5); // Treat as success
      } catch(e) {
          alert('Failed to upvote');
      } finally {
          setLoading(false);
      }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {step < 5 && (
        <div className="mb-10">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 w-full h-1 bg-slate-200 -z-10 rounded"></div>
            <div className="absolute left-0 top-1/2 h-1 bg-blue-600 -z-10 rounded transition-all duration-500 ease-out" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
            {[1, 2, 3, 4].map(num => (
              <div key={num} className={`w-12 h-12 rounded-full flex items-center justify-center font-bold border-4 transition-all duration-300 shadow-sm ${step > num ? 'bg-blue-600 border-blue-600 text-white' : step === num ? 'bg-white border-blue-600 text-blue-600 scale-110' : 'bg-white border-slate-200 text-slate-400'}`}>
                {step > num ? <CheckCircle2 className="w-6 h-6" /> : num}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            <span className={step >= 1 ? 'text-blue-600' : ''}>Snap</span>
            <span className={step >= 2 ? 'text-blue-600' : ''}>Location</span>
            <span className={step >= 3 ? 'text-blue-600' : ''}>Details</span>
            <span className={step >= 4 ? 'text-blue-600' : ''}>Review</span>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 p-6 sm:p-10 overflow-hidden relative">
        {/* Background decorative gradient */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-blue-50 dark:bg-blue-900/20 opacity-50 blur-3xl -z-10"></div>

        {step === 1 && (
          <div className="space-y-6 text-center animate-in slide-in-from-right-4">
            <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-inner border border-blue-100 dark:border-blue-800">
              <Camera className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Evidence Photo</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">Upload a clear picture of the civic issue so the municipality can assess the severity.</p>
            
            {formData.photoUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 h-72 shadow-md group">
                <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button onClick={() => setFormData({...formData, photoUrl: ''})} className="bg-white dark:bg-slate-800 text-rose-600 px-4 py-2 rounded-lg font-bold shadow-lg hover:bg-rose-50 dark:hover:bg-slate-700 transition-colors">Retake Photo</button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 rounded-xl h-72 flex flex-col items-center justify-center hover:bg-blue-50 dark:hover:bg-slate-800 hover:border-blue-400 transition-colors cursor-pointer group">
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform">
                    <UploadCloud className="w-8 h-8 text-blue-500" />
                  </div>
                  <span className="text-base font-bold text-slate-700 dark:text-slate-200">Tap to upload or take photo</span>
                  <span className="text-xs font-medium text-slate-400 mt-2">JPEG, PNG up to 10MB</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </label>
                <button onClick={useMockPhoto} className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">Or use a demo pothole photo</button>
              </div>
            )}
            
            <div className="flex justify-end pt-6 border-t border-slate-100 dark:border-slate-800">
              <button 
                onClick={nextStep} 
                disabled={!formData.photoUrl}
                className="btn-primary"
              >
                Continue to Location <ChevronRight className="w-5 h-5 ml-1" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 text-center animate-in slide-in-from-right-4">
            <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-inner border border-blue-100">
              <MapPin className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Pin Location</h2>
            <p className="text-slate-500 max-w-sm mx-auto">We need exact GPS coordinates to dispatch the repair crew efficiently.</p>
            
            <div className="bg-slate-50 rounded-xl p-8 border border-slate-200 text-center relative overflow-hidden">
              <Map className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 text-slate-200 opacity-50 -z-10" />
              
              <div className="bg-white/80 backdrop-blur border border-slate-200 p-4 rounded-lg shadow-sm inline-block mb-6">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Detected Coordinates</p>
                <code className="text-lg font-bold text-slate-700 tracking-wide">
                  {formData.location.coordinates[1].toFixed(5)}, {formData.location.coordinates[0].toFixed(5)}
                </code>
              </div>
              
              <button onClick={getLocation} className="w-full sm:w-auto mx-auto flex items-center justify-center gap-2 px-6 py-3 bg-white border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 font-bold shadow-sm transition-all active:scale-95">
                <MapPin className="w-5 h-5" /> Auto-Detect Current Location
              </button>
            </div>

            <div className="flex justify-between pt-6 border-t border-slate-100">
              <button onClick={prevStep} className="btn-secondary">
                <ChevronLeft className="w-5 h-5 mr-1" /> Back
              </button>
              <button onClick={nextStep} disabled={checkingDuplicate} className="btn-primary">
                {checkingDuplicate ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : <>Add Details <ChevronRight className="w-5 h-5 ml-1" /></>}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right-4">
            {duplicateId ? (
                <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl text-center space-y-4 shadow-sm relative overflow-hidden">
                    <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
                    <h3 className="text-xl font-bold text-amber-900">Duplicate Found</h3>
                    <p className="text-amber-700 text-sm max-w-sm mx-auto">
                        An issue near this location has already been reported. Tap 'Upvote' to boost its priority instead of creating a duplicate.
                    </p>
                    <div className="flex gap-4 justify-center mt-6">
                        <button onClick={() => setDuplicateId(null)} className="px-4 py-2 border border-amber-300 text-amber-700 font-bold rounded-lg hover:bg-amber-100 transition-colors">
                            Report Anyway
                        </button>
                        <button onClick={handleUpvoteDuplicate} disabled={loading} className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg shadow-sm flex items-center gap-2 transition-colors">
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><ThumbsUp className="w-5 h-5" /> Upvote Issue</>}
                        </button>
                    </div>
                </div>
            ) : (
                <>
                  <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-inner border border-blue-100">
                    <AlignLeft className="w-10 h-10" />
                  </div>
                  <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight text-center">Issue Details</h2>
                  <p className="text-slate-500 text-center max-w-sm mx-auto mb-8">Select the category and provide a brief description of the problem.</p>
                  
                  <div className="space-y-5 text-left max-w-md mx-auto">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Category of Issue</label>
                      <select 
                        className="w-full rounded-xl bg-slate-50 border-slate-300 shadow-sm p-3.5 text-slate-700 font-medium focus:border-blue-500 focus:ring-blue-500 appearance-none"
                        value={formData.category}
                        onChange={e => setFormData({...formData, category: e.target.value})}
                      >
                        <option value="" disabled>Select an appropriate category...</option>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Additional Comments <span className="text-slate-400 font-normal">(Optional)</span></label>
                      <textarea 
                        rows={4}
                        className="w-full rounded-xl bg-slate-50 border-slate-300 shadow-sm p-3.5 text-slate-700 focus:border-blue-500 focus:ring-blue-500 resize-none"
                        placeholder="E.g. It's been leaking for 3 days and flooding the pavement..."
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                      ></textarea>
                    </div>
                  </div>
                </>
            )}

            <div className="flex justify-between pt-6 mt-8 border-t border-slate-100">
              <button onClick={prevStep} className="btn-secondary">
                <ChevronLeft className="w-5 h-5 mr-1" /> Back
              </button>
              <button 
                onClick={nextStep} 
                disabled={!formData.category && !duplicateId}
                className="btn-primary"
              >
                Review Report <ChevronRight className="w-5 h-5 ml-1" />
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in slide-in-from-right-4">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight text-center mb-8">Final Review</h2>
            
            <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="h-56 relative">
                <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex items-end p-5">
                  <span className="px-3 py-1 bg-blue-600 text-white font-bold text-xs rounded-lg shadow-sm uppercase tracking-wider">{formData.category}</span>
                </div>
                {loading && (
                  <div className="absolute inset-0 bg-slate-900/40 flex flex-col items-center justify-center backdrop-blur-sm transition-all">
                    <Loader2 className="w-10 h-10 text-white animate-spin mb-3" />
                    <span className="text-white font-bold tracking-wider">AI Verifying Image...</span>
                  </div>
                )}
              </div>
              <div className="p-6 space-y-4 bg-white">
                {aiError && (
                    <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                        <div>
                            <h4 className="font-bold text-rose-800 text-sm">AI Verification Failed</h4>
                            <p className="text-rose-600 text-xs mt-1 leading-relaxed">{aiError.reason}</p>
                        </div>
                    </div>
                )}

                <div className="flex items-start gap-4">
                  <div className="bg-slate-100 p-2.5 rounded-lg shrink-0">
                    <MapPin className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Location</span>
                    <p className="font-semibold text-slate-900">{formData.ward}</p>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{formData.location.coordinates[1].toFixed(4)}, {formData.location.coordinates[0].toFixed(4)}</p>
                  </div>
                </div>
                
                {formData.description && (
                  <div className="flex items-start gap-4">
                    <div className="bg-slate-100 p-2.5 rounded-lg shrink-0">
                      <AlignLeft className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Description</span>
                      <p className="text-sm text-slate-700 leading-relaxed font-medium">{formData.description}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-between pt-6 border-t border-slate-100">
              <button onClick={prevStep} className="btn-secondary" disabled={loading}>
                <ChevronLeft className="w-5 h-5 mr-1" /> Back
              </button>
              <button onClick={submitForm} disabled={loading} className="btn-primary bg-emerald-600 hover:bg-emerald-500 focus:ring-emerald-500">
                {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Submit to KDMC'}
              </button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="text-center py-12 animate-in zoom-in-95 duration-500">
            <div className="relative inline-block mb-6">
              <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-50"></div>
              <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center relative z-10 shadow-inner border border-emerald-200">
                <CheckCircle2 className="w-12 h-12" />
              </div>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">Report Received!</h2>
            <p className="text-slate-500 mb-8 max-w-sm mx-auto font-medium">Thank you! Your complaint has been officially logged and assigned to a KDMC official for triage.</p>
            
            <button onClick={() => navigate('/')} className="inline-flex items-center justify-center px-8 py-3.5 border border-slate-300 rounded-xl shadow-sm text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all active:scale-95">
              Return to Dashboard
            </button>
          </div>
        )}
      </div>

      <style>{`
        .btn-primary {
          @apply inline-flex items-center justify-center px-6 py-3 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95;
        }
        .btn-secondary {
          @apply inline-flex items-center justify-center px-6 py-3 border border-slate-200 rounded-xl shadow-sm text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50 transition-all active:scale-95;
        }
      `}</style>
    </div>
  );
}
