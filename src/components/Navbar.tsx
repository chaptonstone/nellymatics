import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu, X, Shield, CheckCircle, Database } from 'lucide-react';
import { supabase, isSupabaseConfigured, supabaseUrl, adminWhatsAppNum, paystackPublicKey } from '../lib/supabase';

interface NavbarProps {
  cartCount: number;
  user: any;
  onLogout: () => void;
}

export default function Navbar({ cartCount, user, onLogout }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const isAdmin = user?.user_metadata?.is_admin || false;

  // Sync route changes to close mobile menu
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  return (
    <>
      <nav id="navbar" className="sticky top-0 z-50 bg-charcoal-900/90 backdrop-blur-md border-b border-charcoal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex items-center gap-2 group">
                <span className="bg-gradient-to-r from-gold-500 to-gold-300 text-charcoal-900 font-display font-bold px-3 py-1.5 rounded-lg text-lg tracking-wider group-hover:scale-105 transition-transform duration-200">
                  NGH
                </span>
                <span className="font-display font-semibold text-white text-lg sm:text-xl tracking-tight group-hover:text-gold-400 transition-colors duration-200">
                  Nelly Gadget <span className="text-gold-500">Hub</span>
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Link
                to="/"
                className={`font-medium transition-colors duration-200 ${
                  location.pathname === '/' ? 'text-gold-500' : 'text-charcoal-200 hover:text-white'
                }`}
              >
                Home
              </Link>
              <Link
                to="/shop"
                className={`font-medium transition-colors duration-200 ${
                  location.pathname === '/shop' ? 'text-gold-500' : 'text-charcoal-200 hover:text-white'
                }`}
              >
                Shop
              </Link>
              {user && (
                <Link
                  to="/dashboard"
                  className={`font-medium transition-colors duration-200 ${
                    location.pathname === '/dashboard' ? 'text-gold-500' : 'text-charcoal-200 hover:text-white'
                  }`}
                >
                  My Dashboard
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 bg-gold-900/30 text-gold-400 border border-gold-800/50 px-3 py-1 rounded-full text-sm font-medium hover:bg-gold-900/50 hover:border-gold-500/50 transition-all duration-200"
                >
                  <Shield size={14} />
                  Admin Panel
                </Link>
              )}
            </div>

            {/* Connection Pill & Utilities */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Database Status Indicator */}
              <button
                onClick={() => setShowConfigModal(true)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all duration-200 ${
                  isSupabaseConfigured
                    ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/60 hover:bg-emerald-950/60'
                    : 'bg-amber-950/40 text-amber-400 border-amber-900/60 hover:bg-amber-950/60'
                }`}
              >
                <Database size={12} />
                {isSupabaseConfigured ? 'Supabase Live' : 'Sandbox Active'}
              </button>

              {/* Cart */}
              <Link
                to="/cart"
                className="relative p-2 text-charcoal-200 hover:text-white hover:bg-charcoal-800 rounded-full transition-all duration-200"
              >
                <ShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold-500 text-[10px] font-bold text-charcoal-900 animate-pulse">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Authentication Actions */}
              {user ? (
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-charcoal-300 font-medium hidden lg:inline">
                    Hello, {user.user_metadata?.full_name || user.email?.split('@')[0]}
                  </span>
                  <button
                    onClick={onLogout}
                    className="flex items-center gap-1.5 bg-charcoal-800 hover:bg-charcoal-700 text-charcoal-200 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/login"
                    className="text-charcoal-200 hover:text-white px-4 py-2 text-sm font-medium transition-colors duration-200"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-semibold px-5 py-2.5 rounded-lg text-sm transition-all duration-200 hover:shadow-lg hover:shadow-gold-500/20"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden items-center space-x-3">
              {/* Database Status Indicator for Mobile */}
              <button
                onClick={() => setShowConfigModal(true)}
                className={`p-1.5 rounded-full border ${
                  isSupabaseConfigured
                    ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/60'
                    : 'bg-amber-950/40 text-amber-400 border-amber-900/60'
                }`}
              >
                <Database size={15} />
              </button>

              <Link
                to="/cart"
                className="relative p-2 text-charcoal-200 hover:text-white hover:bg-charcoal-800 rounded-full"
              >
                <ShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold-500 text-[10px] font-bold text-charcoal-900">
                    {cartCount}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 text-charcoal-200 hover:text-white hover:bg-charcoal-800 rounded-lg focus:outline-none"
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isOpen && (
          <div className="md:hidden bg-charcoal-800 border-b border-charcoal-700 py-4 px-4 space-y-3">
            <Link
              to="/"
              className={`block px-3 py-2 rounded-lg font-medium ${
                location.pathname === '/' ? 'bg-gold-500/10 text-gold-400' : 'text-charcoal-200 hover:bg-charcoal-700 hover:text-white'
              }`}
            >
              Home
            </Link>
            <Link
              to="/shop"
              className={`block px-3 py-2 rounded-lg font-medium ${
                location.pathname === '/shop' ? 'bg-gold-500/10 text-gold-400' : 'text-charcoal-200 hover:bg-charcoal-700 hover:text-white'
              }`}
            >
              Shop
            </Link>
            {user && (
              <Link
                to="/dashboard"
                className={`block px-3 py-2 rounded-lg font-medium ${
                  location.pathname === '/dashboard' ? 'bg-gold-500/10 text-gold-400' : 'text-charcoal-200 hover:bg-charcoal-700 hover:text-white'
                }`}
              >
                My Dashboard
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-gold-400 bg-gold-900/20 hover:bg-gold-900/40"
              >
                <Shield size={16} />
                Admin Panel
              </Link>
            )}

            <div className="pt-4 border-t border-charcoal-700 space-y-3">
              {user ? (
                <>
                  <div className="px-3 py-1 text-sm text-charcoal-400">
                    Signed in as: <span className="text-white font-medium">{user.user_metadata?.full_name || user.email}</span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="w-full flex items-center justify-center gap-2 bg-charcoal-700 hover:bg-charcoal-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-200"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    className="flex items-center justify-center border border-charcoal-600 hover:border-white text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="flex items-center justify-center bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-semibold px-4 py-2.5 rounded-lg text-sm transition-all duration-200"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Database Setup Information Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-charcoal-800 border border-gold-500/20 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl shadow-gold-500/5">
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${isSupabaseConfigured ? 'bg-emerald-950/50 text-emerald-400' : 'bg-amber-950/50 text-amber-400'}`}>
                    <Database size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white font-display">
                      Database Connection Status
                    </h3>
                    <p className="text-xs text-charcoal-400">
                      Nelly Gadget Hub Database System
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="text-charcoal-400 hover:text-white p-1 rounded-lg hover:bg-charcoal-700 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-6 space-y-4 text-sm text-charcoal-200 leading-relaxed">
                {isSupabaseConfigured ? (
                  <div className="bg-emerald-950/30 border border-emerald-900/50 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                      <CheckCircle size={16} />
                      Connected to Real Supabase Backend
                    </div>
                    <p className="text-xs text-charcoal-300">
                      The application is securely reading and writing records to your cloud database at <code className="text-emerald-300 select-all font-mono break-all">{supabaseUrl}</code>. All operations are fully synchronized in real-time.
                    </p>
                  </div>
                ) : (
                  <div className="bg-amber-950/20 border border-amber-900/40 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm animate-pulse">
                      <Database size={16} />
                      Running in Simulation Sandbox Mode
                    </div>
                    <p className="text-xs text-charcoal-300">
                      To make testing frictionless, we pre-configured a high-fidelity client-side simulation. You can create accounts, add products, review devices, buy with simulated Paystack/WhatsApp checkout, and test the Admin Portal without entering keys!
                    </p>
                    <div className="pt-2 border-t border-charcoal-800 text-xs">
                      <span className="text-gold-400 font-semibold">How to connect your live Supabase database:</span>
                      <ol className="list-decimal list-inside text-charcoal-400 mt-1.5 space-y-1">
                        <li>Press the <span className="text-white font-medium">Settings</span> button in AI Studio</li>
                        <li>Add <code className="text-amber-200 bg-charcoal-900 px-1 py-0.5 rounded">VITE_SUPABASE_URL</code> and <code className="text-amber-200 bg-charcoal-900 px-1 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code></li>
                        <li>Run the SQL setup script included in the root <code className="text-amber-200 bg-charcoal-900 px-1 py-0.5 rounded">supabase_setup.sql</code> in your Supabase SQL editor!</li>
                      </ol>
                    </div>
                  </div>
                )}
                
                <div className="bg-charcoal-900 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Configured Constants</h4>
                  <div className="grid grid-cols-2 gap-y-1.5 text-xs font-mono">
                    <span className="text-charcoal-400">Admin WhatsApp:</span>
                    <span className="text-gold-400 text-right">{adminWhatsAppNum}</span>
                    
                    <span className="text-charcoal-400">Paystack Key:</span>
                    <span className="text-gold-400 text-right truncate" title={paystackPublicKey}>{paystackPublicKey}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-semibold px-4 py-2 rounded-lg text-sm transition-colors duration-200"
                >
                  Close Panel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
