import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Users,
  Files,
  CheckCircle,
  Clock,
  PieChart as PieIcon,
  BarChart3,
  TrendingUp,
  MapPin,
  ShieldAlert
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const COLORS = ['#16a34a', '#eab308', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        const res = await api.getDashboardStats();
        if (res.success && res.stats) {
          setStats(res.stats);
        }
      } catch (err) {
        console.error('Error fetching admin stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading || !stats) {
    return <div className="py-20 text-center text-sm text-slate-500">Compiling platform analytics from D1...</div>;
  }

  return (
    <div className="space-y-8 py-6">
      {/* Top Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md flex justify-between items-center">
        <div className="space-y-1">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-agri-500/20 text-agri-400 uppercase tracking-wider">
            Cloudflare D1 Live Telemetry
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">Administrative Operations & Analytics</h1>
          <p className="text-slate-400 text-sm">Real-time agricultural disease surveillance and system monitoring</p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold">Farmers Enrolled</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.totalFarmers}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold">Diagnostic Experts</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.totalExperts}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-semibold">Total Reports</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{stats.totalReports}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-amber-600 font-semibold">Pending Review</p>
          <h3 className="text-2xl font-black text-amber-600 mt-1">{stats.pendingReports}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs text-emerald-600 font-semibold">Cases Resolved</p>
          <h3 className="text-2xl font-black text-emerald-600 mt-1">{stats.resolvedReports}</h3>
        </div>
      </div>

      {/* Visual Analytics with Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reports by Crop Category */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-agri-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Reports by Crop Type</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.reportsByCrop || []}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#64748b" fontSize={11} />
                <Tooltip />
                <Bar dataKey="count" fill="#16a34a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Reports by Severity Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <PieIcon className="w-5 h-5 text-agri-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Severity Distribution</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.reportsBySeverity || []}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {(stats.reportsBySeverity || []).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

