import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { DiseaseReport } from '../types';
import { StatusBadge, SeverityBadge } from '../components/StatusBadge';
import { Files, Filter, Search, ArrowRight, MapPin, Calendar, FilePlus } from 'lucide-react';

export const MyReportsPage: React.FC = () => {
  const [reports, setReports] = useState<DiseaseReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function fetchReports() {
      try {
        setLoading(true);
        const params: Record<string, string> = {};
        if (statusFilter) params.status = statusFilter;
        if (severityFilter) params.severity = severityFilter;

        const res = await api.getReports(params);
        if (res.success && res.reports) {
          setReports(res.reports);
        }
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchReports();
  }, [statusFilter, severityFilter]);

  const filtered = reports.filter(r =>
    r.reference_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.crop_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.village.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Disease Reports</h1>
          <p className="text-xs sm:text-sm text-slate-500">History of your agricultural issue submissions and expert recommendations</p>
        </div>
        <Link
          to="/reports/new"
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-agri-600 text-white text-sm font-bold hover:bg-agri-700 shadow-sm transition"
        >
          <FilePlus className="w-4 h-4" />
          <span>New Report</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search crop, village, or reference..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-agri-500"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-agri-500 font-medium"
          >
            <option value="">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="Advisory Provided">Advisory Provided</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-agri-500 font-medium"
          >
            <option value="">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Reports Table / Card List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">Querying Cloudflare D1 database...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <Files className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm text-slate-600 font-medium">No reports match your filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((report) => (
              <div key={report.id} className="p-4 sm:p-5 hover:bg-slate-50/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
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
                    {report.expert_name && (
                      <span className="text-agri-700 font-semibold">
                        Assigned: {report.expert_name}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center self-start sm:self-center">
                  <Link
                    to={`/reports/${report.id}`}
                    className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-agri-600 hover:text-white text-xs font-bold text-slate-700 transition"
                  >
                    <span>View Full Details</span>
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

