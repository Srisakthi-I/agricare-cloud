import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DiseaseReport } from '../types';
import { StatusBadge, SeverityBadge } from '../components/StatusBadge';
import {
  ClipboardCheck,
  AlertOctagon,
  Clock,
  CheckCircle,
  Search,
  Filter,
  ArrowRight,
  MapPin,
  Calendar,
  Layers,
  FileText
} from 'lucide-react';

export const ExpertDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>({ assigned: 0, pendingReview: 0, highSeverity: 0, advisoriesGiven: 0 });
  const [reports, setReports] = useState<DiseaseReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [statsRes, reportsRes] = await Promise.all([
          api.getDashboardStats(),
          api.getReports({
            status: statusFilter,
            severity: severityFilter
          })
        ]);

        if (statsRes.success && statsRes.stats) {
          setStats(statsRes.stats);
        }
        if (reportsRes.success && reportsRes.reports) {
          setReports(reportsRes.reports);
        }
      } catch (err) {
        console.error('Failed to load expert review dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [statusFilter, severityFilter]);

  const filtered = reports.filter(r =>
    r.reference_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.crop_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.village.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 py-6">
      {/* Welcome Expert Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-agri-500/20 text-agri-400 uppercase tracking-wider">
            <span>Plant Pathology Review Center • TNAU Coimbatore</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{user?.name}</h1>
          <p className="text-slate-400 text-sm">
            Specialization: <span className="text-white font-medium">{user?.specialization || 'Crop Protection & Diagnostic Pathology'}</span>
          </p>
        </div>
      </div>

      {/* Metrics Calculated Live from D1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Assigned Cases</p>
            <h3 className="text-2xl font-black text-slate-900">{stats.assigned}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Pending Review</p>
            <h3 className="text-2xl font-black text-amber-600">{stats.pendingReview}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">High / Critical Alerts</p>
            <h3 className="text-2xl font-black text-rose-600">{stats.highSeverity}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Advisories Issued</p>
            <h3 className="text-2xl font-black text-emerald-600">{stats.advisoriesGiven}</h3>
          </div>
        </div>
      </div>

      {/* Review Queue and Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Crop Disease Review Queue</h2>
            <p className="text-xs text-slate-500">Examine farmer symptom submissions and issue prescriptions</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-grow sm:w-60">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search ref, crop, village..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200"
            >
              <option value="">All Statuses</option>
              <option value="Submitted">Submitted (Unassigned)</option>
              <option value="Under Review">Under Review</option>
              <option value="Advisory Provided">Advisory Provided</option>
              <option value="Resolved">Resolved</option>
            </select>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200"
            >
              <option value="">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">Fetching review cases from D1...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No cases match your filter criteria.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((report) => (
              <div key={report.id} className="p-4 hover:bg-slate-50/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center space-x-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                      {report.reference_no}
                    </span>
                    <StatusBadge status={report.status} />
                    <SeverityBadge severity={report.severity} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {report.crop_name} {report.crop_variety ? `(${report.crop_variety})` : ''}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{report.symptoms_observed}</p>
                  <div className="flex items-center space-x-4 text-[11px] text-slate-400">
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{report.village}, {report.district}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(report.created_at).toLocaleDateString()}</span>
                    </span>
                    <span>Farmer: <strong className="text-slate-700">{report.farmer_name || 'Farmer'}</strong></span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-start sm:self-center">
                  <Link
                    to={`/expert/review/${report.id}`}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-agri-600 hover:bg-agri-700 text-white text-xs font-bold shadow-sm transition"
                  >
                    <span>Assess & Prescribe</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

