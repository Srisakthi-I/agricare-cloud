import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Database,
  Cloud,
  FileCheck,
  CheckCircle,
  ArrowRight,
  MapPin,
  Sparkles,
  Users,
  Activity
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-agri-50 to-white rounded-3xl border border-agri-100 p-8 sm:p-12 lg:p-16 shadow-sm">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-agri-100 text-agri-800 text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-4 h-4 text-agri-600" />
            <span>Cloudflare-Native Academic PaaS Platform • Zero-Budget First</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Agricultural Disease Reporting &{' '}
            <span className="bg-gradient-to-r from-agri-700 to-agri-500 bg-clip-text text-transparent">
              Advisory Cloud
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Empowering farmers across <span className="font-semibold text-slate-900">Coimbatore, Tamil Nadu</span> to submit crop symptoms, upload cryptographic-verified field photos, and receive expert diagnostic prescriptions.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/reports/new"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-base font-semibold text-white bg-agri-600 hover:bg-agri-700 shadow-md hover:shadow-lg transition space-x-2"
            >
              <span>Report a Crop Problem</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/catalogue"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-base font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 shadow-sm transition space-x-2"
            >
              <Database className="w-5 h-5 text-slate-500" />
              <span>Browse Disease Catalogue</span>
            </Link>
          </div>

          {/* Quick Demo Credentials Banner */}
          <div className="mt-8 p-4 bg-white/80 backdrop-blur rounded-2xl border border-slate-200 text-xs text-slate-600 max-w-xl mx-auto text-left shadow-sm">
            <p className="font-bold text-slate-800 mb-1 flex items-center justify-between">
              <span>Demo Personas (Pre-seeded with Coimbatore cases)</span>
              <span className="text-agri-700 font-mono">Password@123</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
              <div className="bg-slate-50 p-1.5 rounded border border-slate-100">
                <span className="font-bold text-slate-700 block">Farmer:</span>
                farmer1@agricare.org
              </div>
              <div className="bg-slate-50 p-1.5 rounded border border-slate-100">
                <span className="font-bold text-slate-700 block">Expert (TNAU):</span>
                expert1@tnau.ac.in
              </div>
              <div className="bg-slate-50 p-1.5 rounded border border-slate-100">
                <span className="font-bold text-slate-700 block">Admin:</span>
                admin@agricare.gov.in
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cloud Architecture Showcase */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Cloud Computing Architecture Highlights
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto text-sm">
            Designed to fulfill MCA academic requirements with 100% free serverless services without relying on paid AWS infrastructure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-agri-300 transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              <Cloud className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Cloudflare Pages</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Global CDN deployment with automated HTTPS, zero-cold start client routing, and single-page React delivery.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-agri-300 transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Cloudflare Workers</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Lightweight V8 edge execution runtime hosting REST APIs with role-based JWT verification and zero server overhead.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-agri-300 transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Cloudflare D1</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Serverless SQL relational database with foreign-key constraints, structured migrations, and complete status audit history.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-agri-300 transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              <FileCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Cloudflare R2 + SHA-256</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              S3-compatible zero-egress private object storage with end-to-end cryptographic SHA-256 integrity verification.
            </p>
          </div>
        </div>
      </section>

      {/* Demonstration Demonstration Details */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 space-y-6">
        <div className="flex items-center space-x-2 text-agri-400 text-sm font-semibold">
          <MapPin className="w-5 h-5" />
          <span>Default Demonstration Field Region</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <h4 className="text-lg font-bold text-white">Coimbatore District Belt</h4>
            <p className="text-sm text-slate-400">
              Covers horticulture in Thondamuthur, Alandurai, and Perur, alongside plantation ecosystems in Pollachi.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="text-lg font-bold text-white">Institutional Backing</h4>
            <p className="text-sm text-slate-400">
              Demonstration expert personas aligned with Tamil Nadu Agricultural University (TNAU) pathology specialists.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="text-lg font-bold text-white">Cryptographic File Auditing</h4>
            <p className="text-sm text-slate-400">
              Field image bytes are hashed in real-time before storage to guarantee evidence authenticity and zero tampering.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

