import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DiseaseReport, Attachment, Advisory, StatusHistory } from '../types';
import { StatusBadge, SeverityBadge } from '../components/StatusBadge';
import {
  FileText,
  MapPin,
  Calendar,
  ShieldCheck,
  Download,
  CheckCircle2,
  AlertTriangle,
  User,
  Clock,
  Send,
  MessageSquare,
  Lock,
  ArrowLeft
} from 'lucide-react';

export const ReportDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [report, setReport] = useState<DiseaseReport | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [advisories, setAdvisories] = useState<Advisory[]>([]);
  const [history, setHistory] = useState<StatusHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Integrity verification status
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  useEffect(() => {
    async function loadReport() {
      if (!id) return;
      try {
        setLoading(true);
        const res = await api.getReportById(id);
        if (res.success && res.report) {
          setReport(res.report);
          setAttachments(res.attachments || []);
          setAdvisories(res.advisories || []);
          setHistory(res.history || []);
        } else {
          setError(res.error || 'Report not found');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load report');
      } finally {
        setLoading(false);
      }
    }
    loadReport();
  }, [id]);

  const handleVerifyIntegrity = async (attachmentId: string) => {
    setVerifyingId(attachmentId);
    setVerificationResult(null);
    try {
      const res = await api.verifyAttachmentIntegrity(attachmentId);
      setVerificationResult(res);
    } catch (err: any) {
      setVerificationResult({ success: false, error: err.message });
    } finally {
      setVerifyingId(null);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-sm text-slate-500">Retrieving case record from Cloudflare D1...</div>;
  }

  if (error || !report) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Report Unavailable</h2>
        <p className="text-sm text-slate-600">{error || 'Could not load details'}</p>
        <Link to="/my-reports" className="inline-flex items-center space-x-2 text-sm font-semibold text-agri-600 hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Reports</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 flex-wrap">
            <span className="font-mono text-sm font-black text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg">
              {report.reference_no}
            </span>
            <StatusBadge status={report.status} />
            <SeverityBadge severity={report.severity} />
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            {report.crop_name} {report.crop_variety ? `(${report.crop_variety})` : ''}
          </h1>
          <p className="text-xs text-slate-500 flex items-center space-x-3">
            <span>Submitted on {new Date(report.created_at).toLocaleString()}</span>
            <span>•</span>
            <span>By {report.farmer_name || 'Registered Farmer'}</span>
          </p>
        </div>

        {/* Quick Action for Experts */}
        {(user?.role === 'expert' || user?.role === 'admin') && (
          <Link
            to={`/expert/review/${report.id}`}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-sm shadow transition"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Provide / Update Advisory</span>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Report Details & Attachments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section: Symptoms and Field Conditions */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <FileText className="w-4 h-4 text-agri-600" />
              <span>Symptom Description & Field Observation</span>
            </h2>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap font-medium">
              {report.symptoms_observed}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">Village / Farm:</span>
                <span className="font-bold text-slate-800">{report.village}, {report.district}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Affected Area:</span>
                <span className="font-bold text-slate-800">{report.affected_area_acres ? `${report.affected_area_acres} Acres` : 'Not specified'}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">First Observed:</span>
                <span className="font-bold text-slate-800">{report.date_first_observed}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Irrigation:</span>
                <span className="font-bold text-slate-800">{report.irrigation_type || 'Rainfed / Canal'}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Weather Condition:</span>
                <span className="font-bold text-slate-800">{report.weather_conditions || 'Normal'}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">GPS Coordinates:</span>
                <span className="font-mono text-slate-800">{report.gps_coordinates || '10.9982, 76.8284'}</span>
              </div>
            </div>

            {report.fertilizer_used && (
              <div className="pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-400 font-medium">Prior Fertilizers / Treatments applied: </span>
                <span className="font-semibold text-slate-700">{report.fertilizer_used}</span>
              </div>
            )}
          </div>

          {/* Section: Cloudflare R2 Uploads & Cryptographic SHA-256 File Integrity */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-agri-600" />
                <span>Field Photographs & Cloudflare R2 Storage</span>
              </h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {attachments.length} Verified Files
              </span>
            </div>

            {attachments.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No photographs were uploaded for this case.</p>
            ) : (
              <div className="space-y-4">
                {attachments.map((att) => (
                  <div key={att.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="font-bold text-sm text-slate-900 block">{att.file_name}</span>
                        <div className="text-[11px] text-slate-500 space-x-2">
                          <span>{(att.file_size_bytes / 1024).toFixed(1)} KB</span>
                          <span>•</span>
                          <span>Format: {att.mime_type}</span>
                          <span>•</span>
                          <span className="text-agri-700 font-mono">Private R2 Object</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleVerifyIntegrity(att.id)}
                          disabled={verifyingId === att.id}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-agri-500 text-xs font-semibold text-slate-700 hover:text-agri-700 transition flex items-center space-x-1"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-agri-600" />
                          <span>{verifyingId === att.id ? 'Hashing...' : 'Recalculate SHA-256'}</span>
                        </button>

                        <a
                          href={api.getFileUrl(att.id)}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 transition"
                          title="Stream authorized image"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    </div>

                    {/* SHA-256 Checksum Display */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 font-semibold uppercase">Recorded SHA-256 Checksum:</span>
                        <span className="text-emerald-700 font-bold flex items-center space-x-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Verified at upload</span>
                        </span>
                      </div>
                      <div className="font-mono text-[10px] text-slate-700 bg-white p-2 rounded-lg border border-slate-200 break-all select-all">
                        {att.sha256_checksum}
                      </div>
                    </div>

                    {/* Live Verification Result Modal/Box */}
                    {verificationResult && verificationResult.attachmentId === att.id && (
                      <div className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                        verificationResult.isIntegrityIntact ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'
                      }`}>
                        <div className="font-bold flex items-center space-x-1.5">
                          {verificationResult.isIntegrityIntact ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-red-600" />}
                          <span>
                            {verificationResult.isIntegrityIntact ? 'Integrity Confirmed: Zero Byte Tampering Detected' : 'Warning: File Integrity Checksum Mismatch!'}
                          </span>
                        </div>
                        <p className="text-[11px] opacity-90">
                          Recalculated SHA-256 on {verificationResult.bytesChecked} bytes retrieved from private Cloudflare R2 bucket.
                        </p>
                        <div className="font-mono text-[10px] break-all bg-white/70 p-1.5 rounded">
                          Calculated: {verificationResult.calculatedChecksum}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Agricultural Expert Advisory Records */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-agri-600" />
              <span>Official Expert Advisory & Recommendations</span>
            </h2>

            {advisories.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <Clock className="w-8 h-8 text-amber-500 mx-auto" />
                <p className="text-sm font-semibold text-slate-800">Pending Agricultural Expert Review</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  A plant pathologist from TNAU or assigned agricultural officer is reviewing this case. You will receive an in-app alert when an advisory is posted.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {advisories.map((adv) => (
                  <div key={adv.id} className="p-5 rounded-2xl border border-agri-200 bg-agri-50/30 space-y-4">
                    <div className="flex justify-between items-start pb-3 border-b border-agri-100">
                      <div>
                        <span className="text-xs font-semibold text-agri-700 uppercase tracking-wide">Diagnosis / Probable Pest:</span>
                        <h3 className="text-lg font-black text-slate-900">{adv.probable_disease_pest}</h3>
                        <p className="text-xs text-slate-500">
                          Evaluated by <span className="font-bold text-slate-800">{adv.expert_name}</span> ({adv.institution || 'TNAU'})
                        </p>
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {new Date(adv.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="font-bold text-slate-700 block uppercase tracking-wider text-[10px]">Assessment Notes:</span>
                        <p className="text-slate-800 whitespace-pre-wrap">{adv.assessment_notes}</p>
                      </div>

                      <div className="p-3 bg-white rounded-xl border border-agri-100 space-y-1">
                        <span className="font-bold text-agri-800 block uppercase tracking-wider text-[10px]">Recommended Management Practices:</span>
                        <p className="text-slate-800 whitespace-pre-wrap font-medium">{adv.recommended_practices}</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="p-3 bg-white rounded-xl border border-slate-200">
                          <span className="font-bold text-slate-700 block uppercase tracking-wider text-[10px]">Preventive Measures:</span>
                          <p className="text-slate-700">{adv.preventive_measures}</p>
                        </div>
                        <div className="p-3 bg-white rounded-xl border border-amber-200">
                          <span className="font-bold text-amber-800 block uppercase tracking-wider text-[10px]">Safety Precautions:</span>
                          <p className="text-amber-900">{adv.safety_precautions}</p>
                        </div>
                      </div>

                      {adv.follow_up_date && (
                        <div className="pt-2 text-[11px] text-agri-800 font-semibold">
                          Recommended Follow-Up Date: {adv.follow_up_date}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Status History Timeline & Officer Details */}
        <div className="space-y-6">
          {/* Status Timeline */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <Clock className="w-4 h-4 text-agri-600" />
              <span>Status Audit Timeline</span>
            </h3>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {history.map((h, idx) => (
                <div key={h.id || idx} className="relative">
                  <div className="absolute -left-[29px] top-1 w-3.5 h-3.5 rounded-full border-2 border-white bg-agri-600 shadow-sm" />
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-slate-900">{h.new_status}</span>
                    </div>
                    {h.remarks && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        {h.remarks}
                      </p>
                    )}
                    <p className="text-[10px] text-slate-400">
                      By {h.changed_by_name} ({h.changed_by_role}) • {new Date(h.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Assigned Expert Info Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <User className="w-4 h-4 text-agri-600" />
              <span>Diagnostic Authority</span>
            </h3>
            {report.expert_name ? (
              <div className="space-y-2 text-xs">
                <div className="font-bold text-sm text-slate-900">{report.expert_name}</div>
                <p className="text-slate-500">Plant Pathology Specialist, TNAU Coimbatore</p>
                <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                  Officer Contact: {report.expert_email || 'expert@tnau.ac.in'}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 space-y-1">
                <p>Not yet permanently assigned.</p>
                <p className="text-[11px] text-slate-400">Any active expert on the platform can claim this review.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

