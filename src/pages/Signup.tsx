import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Mail, Lock, Phone, MapPin, User, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SignupProps {
  onSignupSuccess: (session: any) => void;
}

export default function Signup({ onSignupSuccess }: SignupProps) {
  const navigate = useNavigate();

  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Feedback states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Handle Signup Submit
  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
            address,
            is_admin: false
          }
        }
      });

      if (authError) throw authError;

      setSuccess(true);
      
      // Auto sign-in notification after 1.5 seconds
      setTimeout(() => {
        if (data.session) {
          onSignupSuccess(data.session);
          navigate('/dashboard');
        } else {
          // If real Supabase email confirmation is required, show message or redirect
          navigate('/login?confirmation_pending=true');
        }
      }, 1500);

    } catch (err: any) {
      console.error('Sign-up error:', err);
      setError(err.message || 'Failed to register account. Check parameters.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="signup-page" className="max-w-md mx-auto my-12 px-4 sm:px-0">
      <div className="bg-charcoal-800 border border-charcoal-700 rounded-3xl p-8 space-y-6 relative overflow-hidden shadow-xl shadow-gold-500/5">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gold-500/5 via-transparent to-transparent"></div>

        {/* Header */}
        <div className="text-center space-y-2 relative z-10">
          <div className="inline-flex h-12 w-12 bg-gold-500/10 text-gold-500 rounded-2xl items-center justify-center mb-1">
            <UserPlus size={22} />
          </div>
          <h1 className="text-2xl font-display font-extrabold text-white">
            Register Account
          </h1>
          <p className="text-xs text-charcoal-400">
            Join Nelly Gadget Hub (NGH) to shop and track pristine gadgets.
          </p>
        </div>

        {success && (
          <div className="bg-emerald-950/40 border border-emerald-900/60 text-emerald-400 rounded-xl p-3.5 text-xs flex items-center gap-2 relative z-10 animate-fade-in">
            <CheckCircle size={15} className="shrink-0" />
            Registration successful! Logging you in...
          </div>
        )}

        {error && (
          <div className="bg-red-950/40 border border-red-900/60 text-red-400 rounded-xl p-3.5 text-xs flex items-center gap-2 relative z-10 animate-fade-in">
            <AlertCircle size={15} className="shrink-0" />
            {error}
          </div>
        )}

        {/* Signup Form */}
        <form onSubmit={handleSignUp} className="space-y-4 relative z-10">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" size={15} />
              <input
                required
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Chinedu Okafor"
                className="w-full bg-charcoal-900 border border-charcoal-800 focus:border-gold-500/50 text-white rounded-xl pl-10 pr-3 py-2.5 text-xs focus:outline-none"
              />
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Phone number (NGA)</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" size={15} />
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 803 123 4567"
                className="w-full bg-charcoal-900 border border-charcoal-800 focus:border-gold-500/50 text-white rounded-xl pl-10 pr-3 py-2.5 text-xs font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" size={15} />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="chinedu@example.com"
                className="w-full bg-charcoal-900 border border-charcoal-800 focus:border-gold-500/50 text-white rounded-xl pl-10 pr-3 py-2.5 text-xs font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Delivery Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Default Delivery Address</label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3.5 text-charcoal-400" size={15} />
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="45 Allen Avenue, Ikeja, Lagos"
                className="w-full bg-charcoal-900 border border-charcoal-800 focus:border-gold-500/50 text-white rounded-xl pl-10 pr-3 py-2.5 text-xs focus:outline-none leading-relaxed"
              />
            </div>
          </div>

          {/* Passwords row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400" size={13} />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-charcoal-900 border border-charcoal-800 focus:border-gold-500/50 text-white rounded-xl pl-8 pr-3 py-2.5 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Confirm Pass</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400" size={13} />
                <input
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-charcoal-900 border border-charcoal-800 focus:border-gold-500/50 text-white rounded-xl pl-8 pr-3 py-2.5 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>
          </div>


          {/* Sign Up Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold-500 hover:bg-gold-600 disabled:bg-charcoal-700 text-charcoal-900 font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider transition-all"
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <hr className="border-charcoal-700 relative z-10" />

        {/* Foot links */}
        <p className="text-center text-xs text-charcoal-400 relative z-10 font-sans">
          Already have an account?{' '}
          <Link to="/login" className="text-gold-500 hover:underline font-bold">
            Sign In Account
          </Link>
        </p>
      </div>
    </div>
  );
}
