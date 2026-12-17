import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Sprout,
  LogOut,
  Bell,
  User as UserIcon,
  LayoutDashboard,
  FilePlus,
  Files,
  ClipboardCheck,
  Users,
  BookOpen,
  ShieldAlert,
  Menu,
  X
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      api.getNotifications().then((res) => {
        if (res.success && res.unreadCount !== undefined) {
          setUnreadCount(res.unreadCount);
        }
      });
    }
  }, [user, location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-agri-700 to-agri-500 flex items-center justify-center shadow-md">
                <Sprout className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold bg-gradient-to-r from-agri-800 to-agri-600 bg-clip-text text-transparent">
                  AgriCare Cloud
                </span>
                <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-agri-100 text-agri-800 border border-agri-200">
                  Coimbatore
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-3">
            {user ? (
              <>
                {user.role === 'farmer' && (
                  <>
                    <Link
                      to="/farmer/dashboard"
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                        isActive('/farmer/dashboard') ? 'bg-agri-50 text-agri-700' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Dashboard</span>
                    </Link>
                    <Link
                      to="/reports/new"
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                        isActive('/reports/new') ? 'bg-agri-50 text-agri-700' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <FilePlus className="w-4 h-4" />
                      <span>Report Disease</span>
                    </Link>
                    <Link
                      to="/my-reports"
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                        isActive('/my-reports') ? 'bg-agri-50 text-agri-700' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Files className="w-4 h-4" />
                      <span>My Reports</span>
                    </Link>
                  </>
                )}

                {user.role === 'expert' && (
                  <>
                    <Link
                      to="/expert/dashboard"
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                        isActive('/expert/dashboard') ? 'bg-agri-50 text-agri-700' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Review Center</span>
                    </Link>
                  </>
                )}

                {user.role === 'admin' && (
                  <>
                    <Link
                      to="/admin/dashboard"
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                        isActive('/admin/dashboard') ? 'bg-agri-50 text-agri-700' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Admin Analytics</span>
                    </Link>
                    <Link
                      to="/admin/users"
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                        isActive('/admin/users') ? 'bg-agri-50 text-agri-700' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      <span>Users</span>
                    </Link>
                    <Link
                      to="/admin/audit-logs"
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                        isActive('/admin/audit-logs') ? 'bg-agri-50 text-agri-700' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span>Audit Logs</span>
                    </Link>
                  </>
                )}

                <Link
                  to="/catalogue"
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive('/catalogue') ? 'bg-agri-50 text-agri-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Disease Catalogue</span>
                </Link>

                {/* Profile Pill */}
                <div className="flex items-center pl-3 border-l border-slate-200 space-x-3">
                  <Link
                    to="/profile"
                    className="flex items-center space-x-2 text-sm text-slate-700 hover:text-agri-700 font-medium"
                  >
                    <div className="w-8 h-8 rounded-full bg-agri-100 text-agri-800 flex items-center justify-center font-bold">
                      {user.name.charAt(0)}
                    </div>
                    <div className="text-left hidden lg:block">
                      <div className="text-xs font-semibold leading-tight">{user.name}</div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider">{user.role}</div>
                    </div>
                  </Link>

                  <button
                    onClick={handleLogout}
                    title="Sign Out"
                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/catalogue"
                  className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-agri-700"
                >
                  Catalogue
                </Link>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-agri-700 hover:bg-agri-50 rounded-lg transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-agri-600 hover:bg-agri-700 rounded-lg shadow-sm transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 px-4 pt-2 pb-4 space-y-1 bg-white">
          {user ? (
            <>
              <div className="py-2 border-b border-slate-100 mb-2">
                <p className="text-sm font-bold text-slate-800">{user.name}</p>
                <p className="text-xs text-slate-500 uppercase">{user.role} ({user.email})</p>
              </div>
              {user.role === 'farmer' && (
                <>
                  <Link
                    to="/farmer/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/reports/new"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Report Disease
                  </Link>
                  <Link
                    to="/my-reports"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
                  >
                    My Reports
                  </Link>
                </>
              )}
              {user.role === 'expert' && (
                <Link
                  to="/expert/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
                >
                  Review Center
                </Link>
              )}
              {user.role === 'admin' && (
                <>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Admin Analytics
                  </Link>
                  <Link
                    to="/admin/users"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
                  >
                    User Management
                  </Link>
                  <Link
                    to="/admin/audit-logs"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Audit Logs
                  </Link>
                </>
              )}
              <Link
                to="/catalogue"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
              >
                Disease Catalogue
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
              >
                Profile & Settings
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/catalogue"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
              >
                Catalogue
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-white bg-agri-600"
              >
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

