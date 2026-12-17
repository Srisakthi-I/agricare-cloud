import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { DiseaseReference, CropCategory } from '../types';
import { SeverityBadge } from '../components/StatusBadge';
import { BookOpen, Search, Sprout, AlertCircle, ShieldCheck } from 'lucide-react';

export const CropDiseaseCataloguePage: React.FC = () => {
  const [diseases, setDiseases] = useState<DiseaseReference[]>([]);
  const [categories, setCategories] = useState<CropCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCatalogue() {
      try {
        setLoading(true);
        const [catRes, disRes] = await Promise.all([
          api.getCropCategories(),
          api.getDiseases({ category: selectedCategory, search: searchTerm })
        ]);

        if (catRes.success && catRes.categories) setCategories(catRes.categories);
        if (disRes.success && disRes.diseases) setDiseases(disRes.diseases);
      } catch (err) {
        console.error('Error fetching catalogue:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCatalogue();
  }, [selectedCategory, searchTerm]);

  return (
    <div className="space-y-8 py-6">
      <div className="bg-gradient-to-r from-agri-800 to-agri-600 rounded-3xl p-6 sm:p-8 text-white shadow-md">
        <div className="space-y-1">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/20 text-white uppercase tracking-wider">
            Agricultural Reference Guide
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">Crop Disease & Management Catalogue</h1>
          <p className="text-agri-100 text-sm">
            Standard diagnostic profiles for major crops cultivated across Coimbatore and western Tamil Nadu
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-grow">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search symptoms, pathogens, or disease name..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-agri-500"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium"
        >
          <option value="">All Crop Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Disease Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 py-16 text-center text-sm text-slate-500">Querying disease taxonomy from D1...</div>
        ) : diseases.length === 0 ? (
          <div className="col-span-2 py-16 text-center text-sm text-slate-500">No diseases found matching your search.</div>
        ) : (
          diseases.map((d) => (
            <div key={d.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 hover:border-agri-300 transition">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold text-agri-700 uppercase tracking-wider block">
                    {d.crop_category_name || 'Horticulture'}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{d.common_name}</h3>
                  {d.scientific_name && (
                    <p className="text-xs italic text-slate-500">{d.scientific_name}</p>
                  )}
                </div>
                {d.severity_level && <SeverityBadge severity={d.severity_level} />}
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <strong className="block text-slate-700 uppercase tracking-wider text-[10px]">Identified Symptoms:</strong>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">{d.symptoms}</p>
                </div>

                {d.organic_treatment && (
                  <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">
                    <strong className="block text-emerald-800 uppercase tracking-wider text-[10px]">Organic / Biological Treatment:</strong>
                    <p className="text-emerald-900 mt-0.5">{d.organic_treatment}</p>
                  </div>
                )}

                {d.chemical_treatment && (
                  <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                    <strong className="block text-blue-800 uppercase tracking-wider text-[10px]">Chemical Prescription:</strong>
                    <p className="text-blue-900 mt-0.5">{d.chemical_treatment}</p>
                  </div>
                )}

                {d.preventive_measures && (
                  <div>
                    <strong className="block text-slate-700 uppercase tracking-wider text-[10px]">Preventive Guidelines:</strong>
                    <p className="text-slate-600 mt-0.5">{d.preventive_measures}</p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

