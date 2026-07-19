import { useState, useEffect, FormEvent } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { User, ShoppingBag, MapPin, Phone, CheckCircle, Package, ArrowRight, ShieldCheck, Search, Activity, ClipboardList } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Order, Profile } from '../types';

interface DashboardProps {
  user: any;
  onProfileUpdate: (fullName: string) => void;
}

export default function Dashboard({ user, onProfileUpdate }: DashboardProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const showOrderSuccessMsg = searchParams.get('order_success');

  // Dashboard Tab state: 'orders' | 'profile' | 'tracking'
  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'tracking'>('orders');

  // Profile Form states
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Orders states
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Order Tracking State
  const [trackingId, setTrackingId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);

  // Hydrate user profile and orders
  useEffect(() => {
    async function loadDashboardData() {
      if (!user) return;
      try {
        // 1. Fetch Profile
        setProfileLoading(true);
        const { data: profData, error: profError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (profError) throw profError;
        if (profData) {
          setProfile(profData);
          setFullName(profData.full_name || '');
          setPhone(profData.phone || '');
          setAddress(profData.address || '');
        }

        // 2. Fetch Orders
        setOrdersLoading(true);
        const { data: ordData, error: ordError } = await supabase
          .from('orders')
          .select('*, order_items(*, product_id(*))')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (ordError) throw ordError;
        setOrders(ordData || []);
      } catch (err) {
        console.error('Error fetching dashboard records:', err);
      } finally {
        setProfileLoading(false);
        setOrdersLoading(false);
      }
    }

    loadDashboardData();

    // Listen to local sandbox database modifications dynamically
    const handleSync = () => loadDashboardData();
    window.addEventListener('supabase_sim_update', handleSync);
    return () => window.removeEventListener('supabase_sim_update', handleSync);
  }, [user]);

  // Profile Save Handler
  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      setProfileSaving(true);
      setProfileSuccess(false);

      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: fullName,
          phone,
          address,
          is_admin: profile?.is_admin || false
        });

      if (error) throw error;
      
      setProfileSuccess(true);
      onProfileUpdate(fullName);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err) {
      console.error('Error saving user profile details:', err);
      alert('Failed to save profile. Please check credentials.');
    } finally {
      setProfileSaving(false);
    }
  };

  // Order Search Tracker
  const handleTrackOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!trackingId.trim()) return;

    try {
      setTrackingLoading(true);
      setTrackingError(null);
      setTrackedOrder(null);

      // Fetch order by id matching this user
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*, product_id(*))')
        .eq('id', trackingId.trim())
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        setTrackingError('No order found with the provided Reference ID linked to this account.');
      } else {
        setTrackedOrder(data);
      }
    } catch (err: any) {
      console.error('Error tracking order:', err);
      setTrackingError(err.message || 'Error occurred during order search.');
    } finally {
      setTrackingLoading(false);
    }
  };

  // Render Status Badge helpers
  const getStatusBadge = (status: Order['status']) => {
    const configs: Record<Order['status'], { text: string; bg: string; textCol: string }> = {
      pending: { text: 'Payment Pending', bg: 'bg-amber-950/40 border-amber-900/60', textCol: 'text-amber-400' },
      whatsapp_pending: { text: 'WhatsApp Pending Check', bg: 'bg-sky-950/40 border-sky-900/60', textCol: 'text-sky-400' },
      paid: { text: 'Paid & Processing', bg: 'bg-emerald-950/40 border-emerald-900/60', textCol: 'text-emerald-400' },
      shipped: { text: 'Shipped via Logistics', bg: 'bg-indigo-950/40 border-indigo-900/60', textCol: 'text-indigo-400' },
      delivered: { text: 'Delivered Succesfully', bg: 'bg-teal-950/40 border-teal-900/60', textCol: 'text-teal-400' }
    };
    const c = configs[status] || configs.pending;
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${c.bg} ${c.textCol}`}>
        {c.text}
      </span>
    );
  };

  return (
    <div id="dashboard-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Welcome Banner */}
      <div className="bg-charcoal-800 border border-charcoal-700 p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl shadow-gold-500/5">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left,_var(--tw-gradient-stops))] from-gold-500/5 via-transparent to-transparent"></div>
        
        <div className="space-y-2 relative z-10">
          <p className="text-[10px] font-bold text-gold-500 uppercase tracking-widest leading-none">Nelly Gadget Hub Client Portal</p>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white">
            Welcome Back, <span className="text-gold-500">{fullName || user.email?.split('@')[0]}</span>
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-400 max-w-lg">
            Manage your high-end gadget purchases, update physical shipping addresses, and review live tracking updates.
          </p>
        </div>

        {/* Dynamic shortcuts */}
        <div className="flex gap-2.5 shrink-0 relative z-10 text-xs">
          <button
            onClick={() => { setActiveTab('orders'); setSearchParams({}); }}
            className={`px-4 py-2.5 rounded-xl font-bold transition-all ${
              activeTab === 'orders' ? 'bg-gold-500 text-charcoal-900 shadow-md shadow-gold-500/10' : 'bg-charcoal-900 border border-charcoal-700 text-charcoal-300 hover:text-white'
            }`}
          >
            My Orders
          </button>
          <button
            onClick={() => { setActiveTab('profile'); setSearchParams({}); }}
            className={`px-4 py-2.5 rounded-xl font-bold transition-all ${
              activeTab === 'profile' ? 'bg-gold-500 text-charcoal-900 shadow-md shadow-gold-500/10' : 'bg-charcoal-900 border border-charcoal-700 text-charcoal-300 hover:text-white'
            }`}
          >
            My Profile
          </button>
          <button
            onClick={() => { setActiveTab('tracking'); setSearchParams({}); }}
            className={`px-4 py-2.5 rounded-xl font-bold transition-all ${
              activeTab === 'tracking' ? 'bg-gold-500 text-charcoal-900 shadow-md shadow-gold-500/10' : 'bg-charcoal-900 border border-charcoal-700 text-charcoal-300 hover:text-white'
            }`}
          >
            Order Tracker
          </button>
        </div>
      </div>

      {/* Checkout Success alerts */}
      {showOrderSuccessMsg === 'true' && (
        <div className="bg-emerald-950/40 border border-emerald-900/60 rounded-2xl p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <CheckCircle size={26} />
          </div>
          <div className="space-y-1">
            <h3 className="font-display font-bold text-white text-base">Payment Confirmed Successfully!</h3>
            <p className="text-xs text-charcoal-300">
              Your payment of online Escrow was verified via Paystack. Your devices are booked, and NGH logistics team is scheduling packaging. Review status updates below.
            </p>
          </div>
        </div>
      )}

      {showOrderSuccessMsg === 'whatsapp' && (
        <div className="bg-sky-950/40 border border-sky-900/60 rounded-2xl p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center animate-fade-in">
          <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl">
            <Package size={26} />
          </div>
          <div className="space-y-1">
            <h3 className="font-display font-bold text-white text-base">WhatsApp Order Created!</h3>
            <p className="text-xs text-charcoal-300">
              We saved your invoice details as <span className="text-sky-400 font-semibold">whatsapp_pending</span>. If WhatsApp didn't open automatically, please send the pre-generated chat string from your device to NGH sales desk for rapid bank confirmations.
            </p>
          </div>
        </div>
      )}

      {/* Main Content Areas depending on activeTab */}
      <div className="grid grid-cols-1 gap-10">
        
        {/* TAB 1: My Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 border-b border-charcoal-800 pb-4">
              <ClipboardList size={20} className="text-gold-500" />
              <h2 className="text-xl font-display font-bold text-white">Purchase History Logs</h2>
            </div>

            {ordersLoading ? (
              <div className="space-y-4">
                {[...Array(2)].map((_, idx) => (
                  <div key={idx} className="bg-charcoal-800/40 border border-charcoal-800 rounded-2xl h-36 animate-pulse"></div>
                ))}
              </div>
            ) : orders.length > 0 ? (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="bg-charcoal-800/20 border border-charcoal-800 rounded-2xl overflow-hidden shadow-sm">
                    {/* Header bar */}
                    <div className="bg-charcoal-800 border-b border-charcoal-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="grid grid-cols-2 sm:flex sm:items-center gap-x-4 gap-y-1">
                        <div>
                          <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">Order Reference</span>
                          <span className="text-white font-mono font-medium">{order.id}</span>
                        </div>
                        <div className="sm:border-l sm:border-charcoal-700 sm:pl-4">
                          <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">Purchased On</span>
                          <span className="text-charcoal-300 font-medium">
                            {new Date(order.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          </span>
                        </div>
                        <div className="sm:border-l sm:border-charcoal-700 sm:pl-4 col-span-2">
                          <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">Delivery Address</span>
                          <span className="text-charcoal-300 font-medium line-clamp-1" title={order.shipping_address}>{order.shipping_address}</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 flex items-center sm:block gap-2 sm:gap-0 justify-between">
                        <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">Status</span>
                        <div className="mt-0.5">{getStatusBadge(order.status)}</div>
                      </div>
                    </div>

                    {/* Products details */}
                    <div className="px-6 py-4 divide-y divide-charcoal-800/60">
                      {order.order_items?.map((item: any) => (
                        <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                          <div className="flex gap-4 items-center">
                            <div className="h-10 w-10 bg-charcoal-900 border border-charcoal-800 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                              <img src={item.product?.image_url} alt="Gadget" className="h-full w-full object-cover" />
                            </div>
                            <div>
                              <h4 className="font-bold text-white">{item.product?.name || 'Vetted Gadget'}</h4>
                              <p className="text-charcoal-400 text-[10px]">Quantity: {item.quantity} &bull; Unit Price: ₦{(item.price || 0).toLocaleString()}</p>
                            </div>
                          </div>

                          <span className="text-white font-mono font-bold">
                            ₦{((item.price || 0) * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Footer summary bar */}
                    <div className="bg-charcoal-900 px-6 py-4.5 border-t border-charcoal-800/60 flex items-center justify-between text-xs">
                      <div className="text-charcoal-400">
                        Payment Mode: <span className="text-white font-bold uppercase">{order.payment_method}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-charcoal-400 font-semibold">Total Paid (with delivery): </span>
                        <span className="text-gold-500 font-display font-extrabold text-sm ml-1">₦{order.total_amount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-charcoal-800/15 border border-charcoal-800 rounded-3xl space-y-4">
                <ShoppingBag size={32} className="text-charcoal-500 mx-auto" />
                <p className="text-charcoal-400 text-xs">You haven't bought any iPhones or premium accessories yet!</p>
                <Link
                  to="/shop"
                  className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-bold px-4 py-2 rounded-xl text-xs transition-colors inline-block"
                >
                  Start Shopping Outlets
                </Link>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: User Profile */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-2xl">
            <div className="flex items-center gap-2 border-b border-charcoal-800 pb-4">
              <User size={20} className="text-gold-500" />
              <h2 className="text-xl font-display font-bold text-white">Contact & Profile Coordinates</h2>
            </div>

            {profileLoading ? (
              <div className="bg-charcoal-800/40 border border-charcoal-800 rounded-2xl h-72 animate-pulse"></div>
            ) : (
              <form onSubmit={handleProfileSave} className="bg-charcoal-800/20 border border-charcoal-800 p-6 rounded-2xl space-y-4">
                {profileSuccess && (
                  <div className="bg-emerald-950/40 border border-emerald-900/60 text-emerald-400 rounded-xl p-3.5 text-xs flex items-center gap-1.5 animate-fade-in">
                    <CheckCircle size={14} />
                    Profile coordinates updated successfully!
                  </div>
                )}

                {/* Email (static) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Email Profile</label>
                  <input
                    disabled
                    type="email"
                    value={user.email}
                    className="w-full bg-charcoal-900 border border-charcoal-800 text-charcoal-500 rounded-xl px-3 py-2.5 text-xs font-mono cursor-not-allowed"
                  />
                </div>

                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Full Name</label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Chinedu Okafor"
                    className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-sans"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Mobile Phone</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +234 803 123 4567"
                    className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-mono"
                  />
                </div>

                {/* Delivery Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Default Delivery Coordinates</label>
                  <textarea
                    required
                    rows={4}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. 45 Allen Avenue, Behind GTBank, Ikeja, Lagos State"
                    className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 leading-relaxed font-sans"
                  />
                </div>

                {/* Save button */}
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="bg-gold-500 hover:bg-gold-600 disabled:bg-charcoal-700 text-charcoal-900 font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-colors"
                >
                  {profileSaving ? 'Saving...' : 'Update Profile Coordinates'}
                  <ArrowRight size={12} />
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: Order Tracking Widget */}
        {activeTab === 'tracking' && (
          <div className="space-y-6 max-w-3xl">
            <div className="flex items-center gap-2 border-b border-charcoal-800 pb-4">
              <Activity size={20} className="text-gold-500" />
              <h2 className="text-xl font-display font-bold text-white">Live Logistics Tracker</h2>
            </div>

            <p className="text-xs text-charcoal-400 max-w-lg">
              Input your NGH Order Reference ID (found on your order card or checkout billing receipts) to track courier dispatch milestones across Nigeria.
            </p>

            <form onSubmit={handleTrackOrder} className="flex gap-2 max-w-md">
              <input
                required
                type="text"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                placeholder="Enter NGH Reference ID (e.g., sim-x9f2ja8d)"
                className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-mono"
              />
              <button
                type="submit"
                disabled={trackingLoading}
                className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-bold px-5 py-2.5 rounded-xl text-xs shrink-0 flex items-center gap-1 transition-colors"
              >
                <Search size={14} />
                Track
              </button>
            </form>

            {trackingError && (
              <div className="bg-red-950/40 border border-red-900/60 text-red-400 rounded-xl p-3.5 text-xs max-w-md">
                {trackingError}
              </div>
            )}

            {trackingLoading && (
              <div className="animate-pulse bg-charcoal-800/40 border border-charcoal-800 h-40 rounded-2xl max-w-xl"></div>
            )}

            {/* Display tracked order details with vertical timeline progress */}
            {trackedOrder && (
              <div className="bg-charcoal-800/20 border border-charcoal-800 p-6 rounded-2xl max-w-xl space-y-6">
                <div className="flex justify-between items-center text-xs">
                  <div>
                    <span className="text-charcoal-500">Order ID:</span>
                    <p className="text-white font-mono font-bold">{trackedOrder.id}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-charcoal-500">Logistics status:</span>
                    <div className="mt-1">{getStatusBadge(trackedOrder.status)}</div>
                  </div>
                </div>

                <hr className="border-charcoal-800" />

                {/* Vertical Timeline */}
                <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-charcoal-800">
                  {/* Step 5: Delivered */}
                  <div className={`flex gap-4 relative ${['delivered'].includes(trackedOrder.status) ? 'text-white' : 'text-charcoal-500'}`}>
                    <div className={`h-6.5 w-6.5 rounded-full border flex items-center justify-center shrink-0 z-10 text-[9px] font-bold ${
                      ['delivered'].includes(trackedOrder.status) ? 'bg-gold-500 border-gold-500 text-charcoal-900' : 'bg-charcoal-900 border-charcoal-800'
                    }`}>
                      5
                    </div>
                    <div>
                      <h4 className="text-xs font-bold">Milestone 5: Handed to Client</h4>
                      <p className="text-[10px] mt-0.5">Signature logged and device box hand-delivered.</p>
                    </div>
                  </div>

                  {/* Step 4: Shipped */}
                  <div className={`flex gap-4 relative ${['shipped', 'delivered'].includes(trackedOrder.status) ? 'text-white' : 'text-charcoal-500'}`}>
                    <div className={`h-6.5 w-6.5 rounded-full border flex items-center justify-center shrink-0 z-10 text-[9px] font-bold ${
                      ['shipped', 'delivered'].includes(trackedOrder.status) ? 'bg-gold-500 border-gold-500 text-charcoal-900' : 'bg-charcoal-900 border-charcoal-800'
                    }`}>
                      4
                    </div>
                    <div>
                      <h4 className="text-xs font-bold">Milestone 4: Out with Courier Dispatch</h4>
                      <p className="text-[10px] mt-0.5">Transit via cargo logistics hub. Insured courier routing active.</p>
                    </div>
                  </div>

                  {/* Step 3: Paid / Vetted */}
                  <div className={`flex gap-4 relative ${['paid', 'shipped', 'delivered'].includes(trackedOrder.status) ? 'text-white' : 'text-charcoal-500'}`}>
                    <div className={`h-6.5 w-6.5 rounded-full border flex items-center justify-center shrink-0 z-10 text-[9px] font-bold ${
                      ['paid', 'shipped', 'delivered'].includes(trackedOrder.status) ? 'bg-gold-500 border-gold-500 text-charcoal-900' : 'bg-charcoal-900 border-charcoal-800'
                    }`}>
                      3
                    </div>
                    <div>
                      <h4 className="text-xs font-bold">Milestone 3: Verified, Vetted & Sealed</h4>
                      <p className="text-[10px] mt-0.5">Payment Escrow approved. Devices checked for pristine grading and boxed.</p>
                    </div>
                  </div>

                  {/* Step 2: WhatsApp Pending Check (For WhatsApp Orders) */}
                  {trackedOrder.payment_method === 'whatsapp' && (
                    <div className={`flex gap-4 relative ${['whatsapp_pending', 'paid', 'shipped', 'delivered'].includes(trackedOrder.status) ? 'text-white' : 'text-charcoal-500'}`}>
                      <div className={`h-6.5 w-6.5 rounded-full border flex items-center justify-center shrink-0 z-10 text-[9px] font-bold ${
                        ['whatsapp_pending', 'paid', 'shipped', 'delivered'].includes(trackedOrder.status) ? 'bg-gold-500 border-gold-500 text-charcoal-900' : 'bg-charcoal-900 border-charcoal-800'
                      }`}>
                        2
                      </div>
                      <div>
                        <h4 className="text-xs font-bold">Milestone 2: WhatsApp Chat Alignment</h4>
                        <p className="text-[10px] mt-0.5">Invoice awaiting client message receipt and manual bank ledger review.</p>
                      </div>
                    </div>
                  )}

                  {/* Step 1: Registered */}
                  <div className="flex gap-4 text-white relative">
                    <div className="h-6.5 w-6.5 rounded-full border bg-gold-500 border-gold-500 text-charcoal-900 flex items-center justify-center shrink-0 z-10 text-[9px] font-bold">
                      1
                    </div>
                    <div>
                      <h4 className="text-xs font-bold">Milestone 1: Order Registered on Database</h4>
                      <p className="text-[10px] mt-0.5">Cart cleared. System generated invoice parameters successfully.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
