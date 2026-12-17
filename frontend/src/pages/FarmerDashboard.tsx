import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DiseaseReport } from '../types';
import { StatusBadge, SeverityBadge } from '../components/StatusBadge';
import {
  FilePlus,
  Files,
  Clock,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  MapPin,
  Calendar,
  Layers,
  Search
} from 'lucide-react';

export const FarmerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>({ total: 0, pending: 0, advisoryProvided: 0, resolved: 0 });
  const [recentReports, setRecentReports] = useState<DiseaseReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [statsRes, reportsRes] = await Promise.all([
          api.getDashboardStats(),
          api.getReports({ limit: '5' })
        ]);

        if (statsRes.success && statsRes.stats) {
          setStats(statsRes.stats);
        }
        if (reportsRes.success && reportsRes.reports) {
          setRecentReports(reportsRes.reports);
        }
      } catch (err) {
        console.error('Failed to load farmer dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredReports = recentReports.filter(r =>
    r.reference_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.crop_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.symptoms_observed.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 py-6">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-agri-700 to-agri-600 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/20 text-white uppercase tracking-wider">
            Farmer Portal • Coimbatore Region
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Vanakkam, {user?.name}</h1>
          <p className="text-agri-100 text-sm">
            Primary Crop: <span className="font-semibold text-white">{user?.primary_crop || 'Banana & Coconut'}</span> • {user?.village || 'Thondamuthur'}, {user?.district || 'Coimbatore'}
          </p>
        </div>
        <Link
          to="/reports/new"
          className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-white text-agri-800 font-bold hover:bg-agri-50 shadow transition flex-shrink-0"
        >
          <FilePlus className="w-5 h-5 text-agri-700" />
          <span>Report New Problem</span>
        </Link>
      </div>

      {/* Metric Cards (Directly computed from D1 database) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <Files className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Submitted</p>
            <h3 className="text-2xl font-black text-slate-900">{stats.total}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Pending Review</p>
            <h3 className="text-2xl font-black text-amber-600">{stats.pending}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Advisory Ready</p>
            <h3 className="text-2xl font-black text-emerald-600">{stats.advisoryProvided}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-green-100 text-green-800 flex items-center justify-center font-bold">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Cases Resolved</p>
            <h3 className="text-2xl font-black text-green-700">{stats.resolved}</h3>
          </div>
        </div>
      </div>

      {/* Recent Submissions List with Search */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Crop Disease Reports</h2>
            <p className="text-xs text-slate-500">Track status updates and expert diagnostic advisories</p>
          </div>
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search crop or ref..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-agri-500"
              />
            </div>
            <Link
              to="/my-reports"
              className="text-xs font-semibold text-agri-600 hover:text-agri-700 whitespace-nowrap"
            >
              View All ({stats.total})
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading your reports from D1 database...</div>
        ) : filteredReports.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <Files className="w-6 h-6" />
            </div>
            <p className="text-sm text-slate-600 font-medium">No reports found.</p>
            <Link
              to="/reports/new"
              className="inline-flex items-center space-x-2 text-xs font-bold text-agri-600 hover:underline"
            >
              <span>Submit your first crop disease case</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredReports.map((report) => (
              <div key={report.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 p-2 rounded-xl transition">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-slate-700">{report.reference_no}</span>
                    <StatusBadge status={report.status} />
                    <SeverityBadge severity={report.severity} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{report.crop_name} {report.crop_variety ? `(${report.crop_variety})` : ''}</h4>
                  <p className="text-xs text-slate-600 line-clamp-1">{report.symptoms_observed}</p>
                  <div className="flex items-center space-x-4 text-[11px] text-slate-400">
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>{report.village}, {report.district}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(report.created_at).toLocaleDateString()}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center sm:self-center">
                  <Link
                    to={`/reports/${report.id}`}
                    className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-agri-50 hover:text-agri-700 text-xs font-semibold text-slate-700 transition"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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

