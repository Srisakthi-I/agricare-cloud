import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DiseaseReport, Attachment, Advisory } from '../types';
import { StatusBadge, SeverityBadge } from '../components/StatusBadge';
import {
  FileText,
  ShieldCheck,
  Send,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Layers,
  HelpCircle,
  XCircle
} from 'lucide-react';

export const ExpertReviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [report, setReport] = useState<DiseaseReport | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [existingAdvisories, setExistingAdvisories] = useState<Advisory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Advisory Form State
  const [probableDisease, setProbableDisease] = useState('');
  const [assessmentNotes, setAssessmentNotes] = useState('');
  const [recommendedPractices, setRecommendedPractices] = useState('');
  const [preventiveMeasures, setPreventiveMeasures] = useState('');
  const [safetyPrecautions, setSafetyPrecautions] = useState('Wear protective gloves and mask when applying treatments. Follow withholding periods.');
  const [followUpDate, setFollowUpDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Status transition state
  const [statusUpdateMessage, setStatusUpdateMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadCase() {
      if (!id) return;
      try {
        setLoading(true);
        const res = await api.getReportById(id);
        if (res.success && res.report) {
          setReport(res.report);
          setAttachments(res.attachments || []);
          setExistingAdvisories(res.advisories || []);

          // Auto claim if unassigned
          if (!res.report.assigned_expert_id) {
            await api.assignReport(res.report.id);
          }
        } else {
          setError(res.error || 'Failed to retrieve report');
        }
      } catch (err: any) {
        setError(err.message || 'Error loading case details');
      } finally {
        setLoading(false);
      }
    }
    loadCase();
  }, [id]);

  const handleSubmitAdvisory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await api.createAdvisory({
        report_id: report.id,
        probable_disease_pest: probableDisease,
        observed_symptoms: report.symptoms_observed,
        assessment_notes: assessmentNotes,
        recommended_practices: recommendedPractices,
        preventive_measures: preventiveMeasures,
        safety_precautions: safetyPrecautions,
        follow_up_date: followUpDate || null
      });

      if (res.success) {
        navigate(`/reports/${report.id}`);
      } else {
        setError(res.error || 'Failed to record advisory');
      }
    } catch (err: any) {
      setError(err.message || 'Error submitting advisory');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string, remarks?: string) => {
    if (!report) return;
    try {
      const res = await api.updateReportStatus(report.id, { status: newStatus, remarks });
      if (res.success) {
        setStatusUpdateMessage(`Report marked as "${newStatus}"`);
        setReport({ ...report, status: newStatus as any });
      }
    } catch (err: any) {
      setError(err.message || 'Could not update status');
    }
  };

  if (loading) return <div className="py-20 text-center text-sm text-slate-500">Opening diagnosis case in D1...</div>;
  if (error || !report) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Case Load Error</h2>
        <p className="text-sm text-slate-600">{error || 'Could not access report'}</p>
        <Link to="/expert/dashboard" className="text-sm font-semibold text-agri-600 hover:underline">
          Return to Review Queue
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <Link
          to="/expert/dashboard"
          className="inline-flex items-center space-x-2 text-sm font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Review Queue</span>
        </Link>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleUpdateStatus('Additional Information Required', 'Please provide close-up photo of stem')}
            className="px-3 py-1.5 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 transition"
          >
            Request More Info
          </button>
          <button
            onClick={() => handleUpdateStatus('Resolved', 'Farmer reported symptom control after treatment')}
            className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition"
          >
            Mark Resolved
          </button>
        </div>
      </div>

      {statusUpdateMessage && (
        <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-xs font-semibold">
          {statusUpdateMessage}
        </div>
      )}

      {/* Case Overview Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                {report.reference_no}
              </span>
              <StatusBadge status={report.status} />
              <SeverityBadge severity={report.severity} />
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">
              {report.crop_name} {report.crop_variety ? `(${report.crop_variety})` : ''}
            </h1>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>Submitted by {report.farmer_name || 'Farmer'}</div>
            <div>{report.village}, {report.district}</div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs sm:text-sm text-slate-800 whitespace-pre-wrap">
          <strong className="block text-slate-900 font-bold mb-1">Farmer's Observed Symptoms:</strong>
          {report.symptoms_observed}
        </div>

        {/* Display Verified Photos */}
        {attachments.length > 0 && (
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <span className="text-xs font-bold text-slate-700 block">Attached Field Photographs (Cloudflare R2):</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {attachments.map((att) => (
                <div key={att.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex justify-between items-center">
                  <div>
                    <span className="font-bold text-slate-800 block">{att.file_name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">SHA-256 Verified</span>
                  </div>
                  <a
                    href={api.getFileUrl(att.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 bg-white border border-slate-200 rounded text-slate-700 text-xs font-semibold hover:bg-slate-100"
                  >
                    View Photo
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Structured Advisory Editor Form */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-lg font-black text-slate-900">Expert Diagnostic Advisory Form</h2>
          <p className="text-xs text-slate-500">
            Formulate official diagnostic findings, management practices, and chemical/biological controls.
          </p>
        </div>

        <form onSubmit={handleSubmitAdvisory} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Probable Disease / Pest Name *
            </label>
            <input
              type="text"
              required
              value={probableDisease}
              onChange={(e) => setProbableDisease(e.target.value)}
              placeholder="e.g. Sigatoka Leaf Spot, Fusarium Wilt, BLB"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-agri-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Clinical Assessment & Diagnostic Findings *
            </label>
            <textarea
              required
              rows={3}
              value={assessmentNotes}
              onChange={(e) => setAssessmentNotes(e.target.value)}
              placeholder="Detailed explanation of pathology, severity stage, and spread risk in the local climate..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-agri-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Recommended Management Practices (Dosage & Spray Schedule) *
            </label>
            <textarea
              required
              rows={4}
              value={recommendedPractices}
              onChange={(e) => setRecommendedPractices(e.target.value)}
              placeholder="1. Organic / Bio-fungicide spray...\n2. Chemical intervention with exact dilution ratio (e.g. 1ml / Litre)...\n3. Cultural practices..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-agri-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Preventive Measures (Future recurrence prevention)
              </label>
              <textarea
                rows={3}
                value={preventiveMeasures}
                onChange={(e) => setPreventiveMeasures(e.target.value)}
                placeholder="Field drainage, sucker treatment, crop rotation..."
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Safety Precautions & Waiting Period
              </label>
              <textarea
                rows={3}
                value={safetyPrecautions}
                onChange={(e) => setSafetyPrecautions(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Recommended Follow-Up Review Date (Optional)
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full sm:w-64 px-3 py-2 text-sm rounded-xl border border-slate-300"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 rounded-xl text-white font-bold bg-agri-600 hover:bg-agri-700 shadow-md transition disabled:opacity-50 flex items-center justify-center space-x-2 mt-4"
          >
            {isSubmitting ? <span>Recording Advisory in D1...</span> : (
              <>
                <Send className="w-4 h-4" />
                <span>Issue Official Agricultural Advisory</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

