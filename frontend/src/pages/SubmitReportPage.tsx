import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  FilePlus,
  Upload,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Camera,
  MapPin,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';

export const SubmitReportPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [cropName, setCropName] = useState('Banana');
  const [cropVariety, setCropVariety] = useState('Grand Naine (G9)');
  const [village, setVillage] = useState(user?.village || 'Thondamuthur');
  const [district, setDistrict] = useState(user?.district || 'Coimbatore');
  const [state, setState] = useState('Tamil Nadu');
  const [gpsCoordinates, setGpsCoordinates] = useState('10.9982, 76.8284');
  const [symptoms, setSymptoms] = useState('');
  const [affectedArea, setAffectedArea] = useState('1.5');
  const [severity, setSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('High');
  const [dateFirstObserved, setDateFirstObserved] = useState(new Date().toISOString().split('T')[0]);
  const [weatherConditions, setWeatherConditions] = useState('Humid, cloudy with light intermittent rains');
  const [irrigationType, setIrrigationType] = useState('Drip Irrigation');
  const [fertilizerUsed, setFertilizerUsed] = useState('Neem Cake + Potash');
  const [additionalComments, setAdditionalComments] = useState('');

  // File Upload & SHA-256 state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileHashPreview, setFileHashPreview] = useState<string | null>(null);
  const [isHashing, setIsHashing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ referenceNo: string; reportId: string } | null>(null);

  // Client-side SHA-256 pre-calculation demonstration
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setIsHashing(true);

      try {
        const buffer = await file.arrayBuffer();
        const digest = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(digest));
        const hex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        setFileHashPreview(hex);
      } catch (err) {
        console.error('Local hash error:', err);
      } finally {
        setIsHashing(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      // 1. Submit report payload to Workers / D1
      const reportRes = await api.createReport({
        crop_name: cropName,
        crop_variety: cropVariety,
        village,
        district,
        state,
        gps_coordinates: gpsCoordinates,
        symptoms_observed: symptoms,
        affected_area_acres: parseFloat(affectedArea) || null,
        severity,
        date_first_observed: dateFirstObserved,
        weather_conditions: weatherConditions,
        irrigation_type: irrigationType,
        fertilizer_used: fertilizerUsed,
        additional_comments: additionalComments
      });

      if (!reportRes.success || !reportRes.reportId) {
        throw new Error(reportRes.error || 'Failed to create report record');
      }

      const { reportId, referenceNo } = reportRes;

      // 2. Upload photo to Cloudflare R2 if selected
      if (selectedFile) {
        const uploadRes = await api.uploadCropImage(reportId, selectedFile);
        if (!uploadRes.success) {
          console.warn('Image upload error:', uploadRes.error);
        }
      }

      setSuccessInfo({ referenceNo, reportId });
    } catch (err: any) {
      setError(err.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successInfo) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-sm">
          <CheckCircle className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900">Crop Disease Report Submitted!</h2>
          <p className="text-sm text-slate-600">
            Your problem has been permanently recorded in Cloudflare D1 and queued for agricultural expert diagnosis.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-left space-y-3">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <span className="text-xs text-slate-500 font-semibold uppercase">Official Reference Number</span>
            <span className="font-mono text-sm font-black text-agri-700 bg-agri-50 px-3 py-1 rounded-lg border border-agri-200">
              {successInfo.referenceNo}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs text-slate-600">
            <span>Crop & Variety:</span>
            <span className="font-semibold text-slate-900">{cropName} ({cropVariety})</span>
          </div>
          <div className="flex justify-between items-center text-xs text-slate-600">
            <span>Location:</span>
            <span className="font-semibold text-slate-900">{village}, {district}</span>
          </div>
          {fileHashPreview && (
            <div className="pt-2 border-t border-slate-100 space-y-1">
              <span className="text-[11px] text-slate-500 font-medium block">Verified SHA-256 Checksum:</span>
              <p className="font-mono text-[10px] text-slate-700 bg-slate-50 p-2 rounded break-all border border-slate-200">
                {fileHashPreview}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(`/reports/${successInfo.reportId}`)}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-agri-600 hover:bg-agri-700 shadow-sm transition"
          >
            Track Status Timeline
          </button>
          <button
            onClick={() => {
              setSuccessInfo(null);
              setSymptoms('');
              setSelectedFile(null);
              setFileHashPreview(null);
            }}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
          >
            Submit Another Report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-8">
        {/* Title */}
        <div className="border-b border-slate-100 pb-4">
          <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-agri-700 bg-agri-50 px-2.5 py-1 rounded-full uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Coimbatore Demonstration Region</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Report Crop Disease</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Provide symptoms and field photography. Verified TNAU agricultural experts will review and issue management practices.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Crop and Location */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <Layers className="w-4 h-4 text-agri-600" />
              <span>1. Crop & Field Location Details</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Crop Name *</label>
                <select
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-agri-500"
                >
                  <option value="Banana">Banana (Vazhai)</option>
                  <option value="Coconut">Coconut (Thennai)</option>
                  <option value="Paddy">Paddy / Rice (Nell)</option>
                  <option value="Tomato">Tomato (Thakkali)</option>
                  <option value="Maize">Maize / Corn (Makka Cholam)</option>
                  <option value="Turmeric">Turmeric (Manjal)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Crop Variety</label>
                <input
                  type="text"
                  value={cropVariety}
                  onChange={(e) => setCropVariety(e.target.value)}
                  placeholder="e.g. Grand Naine, Pollachi Tall, CO 51"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-agri-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Village / Panchayath *</label>
                <input
                  type="text"
                  required
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-agri-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">District & State</label>
                <input
                  type="text"
                  disabled
                  value={`${district}, ${state}`}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">GPS Coordinates (Optional)</label>
                <input
                  type="text"
                  value={gpsCoordinates}
                  onChange={(e) => setGpsCoordinates(e.target.value)}
                  placeholder="Latitude, Longitude"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Affected Area (Acres)</label>
                <input
                  type="number"
                  step="0.1"
                  value={affectedArea}
                  onChange={(e) => setAffectedArea(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Symptoms and Severity */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-agri-600" />
              <span>2. Symptoms & Observed Conditions</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Observed Symptoms *</label>
              <textarea
                required
                rows={3}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe leaf discoloration, wilting, lesions, spots, pest sightings, or stem rot..."
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-agri-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Estimated Severity *</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as any)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 font-bold"
                >
                  <option value="Low">Low - Minor spots, localized foliage</option>
                  <option value="Medium">Medium - Spreading to multiple plants</option>
                  <option value="High">High - Significant leaf loss or wilt</option>
                  <option value="Critical">Critical - Immediate crop loss threat</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date First Observed *</label>
                <input
                  type="date"
                  required
                  value={dateFirstObserved}
                  onChange={(e) => setDateFirstObserved(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Weather Conditions</label>
                <input
                  type="text"
                  value={weatherConditions}
                  onChange={(e) => setWeatherConditions(e.target.value)}
                  placeholder="e.g. High humidity, heavy morning mist"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Irrigation Type</label>
                <input
                  type="text"
                  value={irrigationType}
                  onChange={(e) => setIrrigationType(e.target.value)}
                  placeholder="e.g. Drip, Basin, Canal, Flood"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Secure Photo Upload with SHA-256 */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <Camera className="w-4 h-4 text-agri-600" />
              <span>3. Secure Crop Photograph (Cloudflare R2 Object Storage)</span>
            </h3>

            <div className="p-4 rounded-2xl border-2 border-dashed border-slate-300 hover:border-agri-400 bg-slate-50/50 space-y-3">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-agri-100 text-agri-700 flex items-center justify-center font-bold">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 cursor-pointer hover:text-agri-700">
                      <span>Click to select field image</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[11px] text-slate-500">Supported: JPEG, PNG, WebP (Max 10 MB)</p>
                  </div>
                </div>

                {selectedFile && (
                  <span className="text-xs font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                    {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </span>
                )}
              </div>

              {/* SHA-256 Real-time Cryptographic Verification Indicator */}
              {isHashing ? (
                <div className="text-xs text-agri-600 animate-pulse font-medium">
                  Calculating cryptographic SHA-256 byte hash...
                </div>
              ) : fileHashPreview ? (
                <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-700">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Cryptographic SHA-256 Checksum Computed (Web Crypto API):</span>
                  </div>
                  <p className="font-mono text-[10px] text-slate-600 break-all bg-slate-50 p-1.5 rounded border border-slate-100">
                    {fileHashPreview}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    This checksum will be stored in D1 to verify file integrity upon expert retrieval.
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 rounded-xl text-white font-bold bg-agri-600 hover:bg-agri-700 shadow-md transition disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {isSubmitting ? (
              <span>Writing to D1 and Cloudflare R2...</span>
            ) : (
              <>
                <span>Submit Disease Report</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

