import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Sprout, User, Lock, Mail, Phone, MapPin, Building, Award, ArrowRight, AlertCircle } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState<'farmer' | 'expert'>('farmer');

  // Common fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Farmer specific
  const [village, setVillage] = useState('Thondamuthur');
  const [taluk, setTaluk] = useState('Perur');
  const [district, setDistrict] = useState('Coimbatore');
  const [state, setState] = useState('Tamil Nadu');
  const [farmSize, setFarmSize] = useState('3.5');
  const [primaryCrop, setPrimaryCrop] = useState('Banana');

  // Expert specific
  const [specialization, setSpecialization] = useState('Plant Pathology & Mycology');
  const [institution, setInstitution] = useState('Tamil Nadu Agricultural University (TNAU)');
  const [qualification, setQualification] = useState('Ph.D. in Agriculture');
  const [yearsExperience, setYearsExperience] = useState('10');

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload: any = {
      name,
      email,
      password,
      role,
      phone,
      profile: role === 'farmer' ? {
        village,
        taluk,
        district,
        state,
        farm_size_acres: parseFloat(farmSize) || 2.0,
        primary_crop: primaryCrop
      } : {
        specialization,
        institution,
        qualification,
        years_experience: parseInt(yearsExperience, 10) || 5
      }
    };

    try {
      const res = await api.register(payload);
      if (res.success && res.token && res.user) {
        login(res.token, res.user);
        if (role === 'farmer') navigate('/farmer/dashboard');
        else navigate('/expert/dashboard');
      } else {
        setError(res.error || 'Registration failed');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with Cloudflare Workers API');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 sm:px-6">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-xl bg-agri-600 text-white items-center justify-center shadow">
            <Sprout className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Create AgriCare Account</h2>
          <p className="text-sm text-slate-600">Register as a Farmer or Agricultural Diagnostic Expert</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setRole('farmer')}
            className={`py-2 text-sm font-bold rounded-lg transition ${
              role === 'farmer' ? 'bg-white text-agri-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Farmer Registration
          </button>
          <button
            type="button"
            onClick={() => setRole('expert')}
            className={`py-2 text-sm font-bold rounded-lg transition ${
              role === 'expert' ? 'bg-white text-agri-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Expert Registration
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. S. Ramanathan"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-agri-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-agri-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-agri-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 94430 00000"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-agri-500"
                />
              </div>
            </div>
          </div>

          {/* Conditional Profile Details */}
          {role === 'farmer' ? (
            <div className="p-4 bg-agri-50/50 rounded-xl border border-agri-100 space-y-4">
              <h4 className="text-xs font-bold text-agri-900 uppercase tracking-wider flex items-center space-x-1.5">
                <MapPin className="w-4 h-4 text-agri-600" />
                <span>Farm & Location Profile (Tamil Nadu)</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Village / Panchayath</label>
                  <input
                    type="text"
                    required
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Taluk / Block</label>
                  <input
                    type="text"
                    value={taluk}
                    onChange={(e) => setTaluk(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">District</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Farm Land Holding (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={farmSize}
                    onChange={(e) => setFarmSize(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-600 mb-1">Primary Crop Cultivated</label>
                  <input
                    type="text"
                    value={primaryCrop}
                    onChange={(e) => setPrimaryCrop(e.target.value)}
                    placeholder="e.g. Banana, Coconut, Paddy, Tomato"
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 space-y-4">
              <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center space-x-1.5">
                <Building className="w-4 h-4 text-blue-600" />
                <span>Agricultural Expert Credentials</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-600 mb-1">Specialization / Domain</label>
                  <input
                    type="text"
                    required
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="e.g. Plant Pathology, Entomology, Agronomy"
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Institution / University</label>
                  <input
                    type="text"
                    required
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="e.g. TNAU Coimbatore"
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Qualification</label>
                  <input
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="e.g. Ph.D. or M.Sc. Agriculture"
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 rounded-xl text-white font-semibold bg-agri-600 hover:bg-agri-700 shadow-sm transition disabled:opacity-50 flex items-center justify-center space-x-2 mt-4"
          >
            {isSubmitting ? <span>Registering User...</span> : (
              <>
                <span>Complete Registration</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-agri-600 hover:text-agri-700 underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
};

