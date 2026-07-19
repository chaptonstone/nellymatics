import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ShieldCheck, Truck, RotateCcw, Award } from 'lucide-react';
import { fetchFooterSettings, FooterSettings, DEFAULT_FOOTER } from '../lib/settings';

export default function Footer() {
  const [settings, setSettings] = useState<FooterSettings>(DEFAULT_FOOTER);

  useEffect(() => {
    async function loadSettings() {
      const data = await fetchFooterSettings();
      setSettings(data);
    }
    loadSettings();

    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.key === 'footer') {
        setSettings(customEvent.detail.value);
      }
    };
    window.addEventListener('site_settings_updated', handleUpdate);
    return () => window.removeEventListener('site_settings_updated', handleUpdate);
  }, []);

  return (
    <footer id="footer" className="bg-charcoal-950 border-t border-charcoal-800 text-charcoal-300">
      {/* Brand Value Props bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-b border-charcoal-800 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gold-500/10 text-gold-500 rounded-lg">
            <Award size={20} />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white font-display">100% Genuine Gadgets</h4>
            <p className="text-xs text-charcoal-400">Direct Apple & Android warranty</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gold-500/10 text-gold-500 rounded-lg">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white font-display">Secured Payments</h4>
            <p className="text-xs text-charcoal-400">Paystack and verified WhatsApp</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gold-500/10 text-gold-500 rounded-lg">
            <Truck size={20} />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white font-display">Nationwide Delivery</h4>
            <p className="text-xs text-charcoal-400">Insured delivery across Nigeria</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gold-500/10 text-gold-500 rounded-lg">
            <RotateCcw size={20} />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white font-display">Easy Device Swap</h4>
            <p className="text-xs text-charcoal-400">Upgrade your old phone in-store</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Brand column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="bg-gradient-to-r from-gold-500 to-gold-300 text-charcoal-900 font-display font-bold px-2.5 py-1 rounded text-sm tracking-wider">
              NGH
            </span>
            <span className="font-display font-semibold text-white text-lg tracking-tight">
              Nelly Gadget <span className="text-gold-500">Hub</span>
            </span>
          </div>
          <p className="text-sm text-charcoal-400 leading-relaxed max-w-sm">
            Nigeria's absolute premier destination for high-end iPhones, premium Android devices, and stellar gadgets. We redefine mobile luxury, reliability, and client convenience.
          </p>
          <p className="text-xs text-charcoal-500">
            © 2026 Nelly Gadget Hub - NGH. All rights reserved.
          </p>
        </div>

        {/* Links column */}
        <div>
          <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wider mb-4 border-l-2 border-gold-500 pl-3">
            Quick Links
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/" className="hover:text-gold-400 transition-colors">Home Landing</Link>
            </li>
            <li>
              <Link to="/shop" className="hover:text-gold-400 transition-colors">Shop iPhones & Androids</Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-gold-400 transition-colors">My Cart Summary</Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-gold-400 transition-colors">My Order History</Link>
            </li>
          </ul>
        </div>

        {/* Contact column */}
        <div className="space-y-4">
          <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wider border-l-2 border-gold-500 pl-3">
            Get In Touch
          </h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin size={18} className="text-gold-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-medium">Hub Locations & Address:</p>
                <p className="text-charcoal-400 whitespace-pre-line">{settings.address}</p>
                {settings.hours && (
                  <>
                    <p className="text-white font-medium mt-1">Business Hours:</p>
                    <p className="text-charcoal-400">{settings.hours}</p>
                  </>
                )}
              </div>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone size={16} className="text-gold-500 shrink-0" />
              <span className="text-charcoal-400">{settings.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={16} className="text-gold-500 shrink-0" />
              <span className="text-charcoal-400">{settings.email}</span>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
