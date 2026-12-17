import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, MapPin, Building, Shield, Calendar } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center space-x-4 border-b border-slate-100 pb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-agri-700 to-agri-500 text-white flex items-center justify-center font-bold text-2xl shadow-md">
            {user.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900">{user.name}</h1>
            <p className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-agri-100 text-agri-800 uppercase inline-block mt-1">
              {user.role} Account
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs sm:text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
              <span className="text-slate-400 font-semibold block text-xs uppercase flex items-center space-x-1">
                <Mail className="w-3.5 h-3.5" />
                <span>Email Address</span>
              </span>
              <p className="font-bold text-slate-800">{user.email}</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
              <span className="text-slate-400 font-semibold block text-xs uppercase flex items-center space-x-1">
                <Phone className="w-3.5 h-3.5" />
                <span>Phone Number</span>
              </span>
              <p className="font-bold text-slate-800">{user.phone || '+91 94430 00000'}</p>
            </div>
          </div>

          {user.role === 'farmer' && (
            <div className="p-4 bg-agri-50/50 rounded-xl border border-agri-100 space-y-3">
              <h3 className="font-bold text-agri-900 uppercase text-xs flex items-center space-x-1.5">
                <MapPin className="w-4 h-4 text-agri-600" />
                <span>Agricultural Holding Details</span>
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">Village:</span>
                  <span className="font-bold text-slate-800">{user.village || 'Thondamuthur'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">District:</span>
                  <span className="font-bold text-slate-800">{user.district || 'Coimbatore'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Farm Size:</span>
                  <span className="font-bold text-slate-800">{user.farm_size_acres ? `${user.farm_size_acres} Acres` : '4.5 Acres'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Primary Crop:</span>
                  <span className="font-bold text-slate-800">{user.primary_crop || 'Banana & Coconut'}</span>
                </div>
              </div>
            </div>
          )}

          {user.role === 'expert' && (
            <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 space-y-3">
              <h3 className="font-bold text-blue-900 uppercase text-xs flex items-center space-x-1.5">
                <Building className="w-4 h-4 text-blue-600" />
                <span>Pathology & Research Credentials</span>
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="col-span-2">
                  <span className="text-slate-500 block">Specialization:</span>
                  <span className="font-bold text-slate-800">{user.specialization || 'Plant Pathology & Mycology'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Institution:</span>
                  <span className="font-bold text-slate-800">{user.institution || 'TNAU Coimbatore'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Affiliation:</span>
                  <span className="font-bold text-slate-800">Department of Plant Pathology</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

