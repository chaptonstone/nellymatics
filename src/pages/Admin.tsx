import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Shield, ClipboardList, Users, MessageSquare, Plus, Edit, Trash2, CheckCircle, Trash, AlertCircle, RefreshCw, Upload, Sparkles, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product, Order, Profile } from '../types';

interface AdminProps {
  user: any;
}

export default function Admin({ user }: AdminProps) {
  const navigate = useNavigate();

  // Redirect if they aren't admin (double guard)
  useEffect(() => {
    const isUserAdmin = user?.user_metadata?.is_admin || 
                        user?.email === 'chaptonstone@gmail.com' || 
                        user?.email === 'oniellcharles@gmail.com' || 
                        user?.email === 'admin@nellygadget.com';
    if (!isUserAdmin) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  // Tab State: 'products' | 'orders' | 'users' | 'whatsapp' | 'settings'
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'users' | 'whatsapp' | 'settings'>('products');

  // Datasets
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states: Product Add/Edit
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [productFormId, setProductFormId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pCategory, setPCategory] = useState('iPhone');
  const [pBrand, setPBrand] = useState('Apple');
  const [pPrice, setPPrice] = useState(0);
  const [pStock, setPStock] = useState(10);
  const [pImageFile, setPImageFile] = useState<File | null>(null);
  const [pImageUrl, setPImageUrl] = useState('');
  const [pIsFeatured, setPIsFeatured] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form states: File Upload feedback
  const [uploadingImage, setUploadingImage] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [actionErrorMsg, setActionErrorMsg] = useState<string | null>(null);

  // Site Settings Form States
  const [heroBadge, setHeroBadge] = useState('');
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [heroDescription, setHeroDescription] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [heroStat1Val, setHeroStat1Val] = useState('');
  const [heroStat1Lbl, setHeroStat1Lbl] = useState('');
  const [heroStat2Val, setHeroStat2Val] = useState('');
  const [heroStat2Lbl, setHeroStat2Lbl] = useState('');
  const [heroStat3Val, setHeroStat3Val] = useState('');
  const [heroStat3Lbl, setHeroStat3Lbl] = useState('');

  const [footerAddress, setFooterAddress] = useState('');
  const [footerPhone, setFooterPhone] = useState('');
  const [footerEmail, setFooterEmail] = useState('');
  const [footerHours, setFooterHours] = useState('');

  // Load datasets
  const loadAdminData = async () => {
    try {
      setLoading(true);
      // 1. Fetch products
      const { data: prodData } = await supabase.from('products').select('*').order('name');
      setProducts(prodData || []);

      // 2. Fetch all orders
      const { data: ordData } = await supabase.from('orders').select('*, order_items(*, product_id(*))').order('created_at', { ascending: false });
      setOrders(ordData || []);

      // 3. Fetch users profiles
      const { data: profData } = await supabase.from('profiles').select('*').order('full_name');
      setUsers(profData || []);
    } catch (err) {
      console.error('Error fetching admin datasets:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSiteSettings = async () => {
    try {
      const { fetchHeroSettings, fetchFooterSettings } = await import('../lib/settings');
      const hero = await fetchHeroSettings();
      const footer = await fetchFooterSettings();
      
      setHeroBadge(hero.badge || '');
      setHeroTitle(hero.title || '');
      setHeroSubtitle(hero.subtitle || '');
      setHeroDescription(hero.description || '');
      setHeroImageUrl(hero.image_url || '');
      setHeroStat1Val(hero.stat_1_val || '');
      setHeroStat1Lbl(hero.stat_1_lbl || '');
      setHeroStat2Val(hero.stat_2_val || '');
      setHeroStat2Lbl(hero.stat_2_lbl || '');
      setHeroStat3Val(hero.stat_3_val || '');
      setHeroStat3Lbl(hero.stat_3_lbl || '');

      setFooterAddress(footer.address || '');
      setFooterPhone(footer.phone || '');
      setFooterEmail(footer.email || '');
      setFooterHours(footer.hours || '');
    } catch (err) {
      console.error('Error loading site settings:', err);
    }
  };

  useEffect(() => {
    loadAdminData();
    loadSiteSettings();

    // Listen to local sandbox database modifications dynamically
    const handleSync = () => loadAdminData();
    window.addEventListener('supabase_sim_update', handleSync);
    return () => window.removeEventListener('supabase_sim_update', handleSync);
  }, []);

  // Handle Photo upload to Supabase Storage Bucket 'product-images'
  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      setActionErrorMsg(null);

      // Uploading to Supabase Storage 'product-images' bucket
      const filePath = `products/${Date.now()}_${file.name}`;
      const { data, error } = await supabase.storage.from('product-images').upload(filePath, file);

      if (error) {
        // Fallback to Base64 read if upload is forbidden by RLS/policies
        console.warn('Storage upload failed (possibly due to RLS policies). Falling back to Base64 local data URL...', error);
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setPImageUrl(reader.result);
            setActionSuccessMsg('Converted image to a Local Data URL successfully (Storage policies bypassed)!');
            setTimeout(() => setActionSuccessMsg(null), 5000);
          }
        };
        reader.readAsDataURL(file);
        return;
      }

      // Retrieve public URL
      const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(filePath);
      setPImageUrl(urlData.publicUrl);
      setActionSuccessMsg('Product image uploaded successfully to public bucket!');
      setTimeout(() => setActionSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error('Error uploading product photo:', err);
      // Fallback in catch block to ensure the user is NEVER blocked
      try {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setPImageUrl(reader.result);
            setActionSuccessMsg('Converted image to a Local Data URL successfully (Storage policies bypassed)!');
            setTimeout(() => setActionSuccessMsg(null), 5000);
          }
        };
        reader.readAsDataURL(file);
      } catch (readErr) {
        setActionErrorMsg('Storage Upload failed: ' + err.message);
      }
    } finally {
      setUploadingImage(false);
    }
  };

  // Product Create or Update Submit
  const handleProductSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setActionErrorMsg(null);
      setActionSuccessMsg(null);

      const payload = {
        name: pName,
        description: pDescription,
        category: pCategory,
        brand: pBrand,
        price: Number(pPrice),
        stock: Number(pStock),
        image_url: pImageUrl || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=60',
        is_featured: pIsFeatured
      };

      if (isEditingProduct && productFormId) {
        // Update product
        const { error } = await supabase.from('products').update(payload).eq('id', productFormId);
        if (error) throw error;
        setActionSuccessMsg(`Successfully updated gadget: ${pName}`);
      } else {
        // Insert product
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
        setActionSuccessMsg(`Successfully added new gadget: ${pName}`);
      }

      // Reset Form fields
      clearProductForm();
      loadAdminData();
      setTimeout(() => setActionSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error('Error saving product records:', err);
      setActionErrorMsg(err.message || 'Failed to save product records.');
    }
  };

  // Clear Form helper
  const clearProductForm = () => {
    setIsEditingProduct(false);
    setProductFormId(null);
    setPName('');
    setPDescription('');
    setPCategory('iPhone');
    setPBrand('Apple');
    setPPrice(0);
    setPStock(10);
    setPImageUrl('');
    setPImageFile(null);
    setPIsFeatured(false);
  };

  // Edit Product trigger
  const triggerEditProduct = (prod: Product) => {
    setIsEditingProduct(true);
    setProductFormId(prod.id);
    setPName(prod.name);
    setPDescription(prod.description);
    setPCategory(prod.category);
    setPBrand(prod.brand);
    setPPrice(prod.price);
    setPStock(prod.stock);
    setPImageUrl(prod.image_url);
    setPIsFeatured(prod.is_featured);
    
    // Smooth scroll to product form
    document.getElementById('product-form-anchor')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Delete product record
  const handleDeleteProduct = async (id: string, name: string) => {
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      setActionSuccessMsg(`Successfully deleted product: ${name}`);
      setDeleteConfirmId(null);
      loadAdminData();
      setTimeout(() => setActionSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error('Error deleting product:', err);
      setActionErrorMsg(err.message || 'Failed to delete product.');
    }
  };

  // Update Order Status (including manual inventory checks)
  const handleUpdateOrderStatus = async (orderId: string, currentStatus: Order['status'], newStatus: Order['status']) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      setActionSuccessMsg(`Updated Order Status to: ${newStatus}`);
      loadAdminData();
      setTimeout(() => setActionSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error('Error updating order status:', err);
      setActionErrorMsg(err.message || 'Failed to update order status.');
    }
  };

  // Toggle Admin status for users
  const handleToggleAdminStatus = async (profileId: string, currentIsAdmin: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_admin: !currentIsAdmin })
        .eq('id', profileId);

      if (error) throw error;
      setActionSuccessMsg(`Updated Admin permission for user profile.`);
      loadAdminData();
      setTimeout(() => setActionSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error('Error updating profile admin roles:', err);
      setActionErrorMsg(err.message || 'Failed to update user profile administrative privilege.');
    }
  };

  const handleSaveHeroSettings = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const { saveSiteSettings } = await import('../lib/settings');
      const payload = {
        badge: heroBadge,
        title: heroTitle,
        subtitle: heroSubtitle,
        description: heroDescription,
        image_url: heroImageUrl,
        stat_1_val: heroStat1Val,
        stat_1_lbl: heroStat1Lbl,
        stat_2_val: heroStat2Val,
        stat_2_lbl: heroStat2Lbl,
        stat_3_val: heroStat3Val,
        stat_3_lbl: heroStat3Lbl
      };
      await saveSiteSettings('hero', payload);
      setActionSuccessMsg('Hero section settings saved successfully and live-updated!');
      setTimeout(() => setActionSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error(err);
      setActionErrorMsg('Failed to save Hero settings: ' + err.message);
    }
  };

  const handleSaveFooterSettings = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const { saveSiteSettings } = await import('../lib/settings');
      const payload = {
        address: footerAddress,
        phone: footerPhone,
        email: footerEmail,
        hours: footerHours,
        facebook_url: 'https://facebook.com',
        twitter_url: 'https://twitter.com',
        instagram_url: 'https://instagram.com/nellygadgethub'
      };
      await saveSiteSettings('footer', payload);
      setActionSuccessMsg('Footer details saved successfully and live-updated!');
      setTimeout(() => setActionSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error(err);
      setActionErrorMsg('Failed to save Footer settings: ' + err.message);
    }
  };

  // WhatsApp Pending orders filter
  const whatsappPendingOrders = orders.filter(
    (o) => o.payment_method === 'whatsapp' || o.status === 'whatsapp_pending'
  );

  // Render Status Badge helper
  const getStatusBadge = (status: Order['status']) => {
    const configs: Record<Order['status'], { text: string; bg: string; textCol: string }> = {
      pending: { text: 'Pending', bg: 'bg-amber-950/40 border-amber-900/60', textCol: 'text-amber-400' },
      whatsapp_pending: { text: 'WA Pending', bg: 'bg-sky-950/40 border-sky-900/60', textCol: 'text-sky-400' },
      paid: { text: 'Paid', bg: 'bg-emerald-950/40 border-emerald-900/60', textCol: 'text-emerald-400' },
      shipped: { text: 'Shipped', bg: 'bg-indigo-950/40 border-indigo-900/60', textCol: 'text-indigo-400' },
      delivered: { text: 'Delivered', bg: 'bg-teal-950/40 border-teal-900/60', textCol: 'text-teal-400' }
    };
    const c = configs[status] || configs.pending;
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${c.bg} ${c.textCol}`}>
        {c.text}
      </span>
    );
  };

  return (
    <div id="admin-panel-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="bg-charcoal-850 border border-gold-500/20 p-6 sm:p-8 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden shadow-xl shadow-gold-500/5">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left,_var(--tw-gradient-stops))] from-gold-500/10 via-transparent to-transparent"></div>

        <div className="space-y-1 relative z-10">
          <p className="text-[10px] font-bold text-gold-500 uppercase tracking-widest leading-none">Security Clearance</p>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white flex items-center gap-2">
            <Shield className="text-gold-500 shrink-0" size={26} />
            NGH Administrator Command Console
          </h1>
          <p className="text-xs text-charcoal-400">
            Fulfill orders, monitor inventory stock levels, and coordinate WhatsApp chat transactions.
          </p>
        </div>

        {/* Global sync button */}
        <button
          onClick={loadAdminData}
          className="relative z-10 bg-charcoal-800 border border-charcoal-700 hover:border-gold-500/30 text-white font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center gap-2 cursor-pointer transition-all shrink-0"
        >
          <RefreshCw size={14} />
          Sync Ledger
        </button>
      </div>

      {/* Global Toast Alert Messages */}
      {actionSuccessMsg && (
        <div className="bg-emerald-950/40 border border-emerald-900/60 text-emerald-400 rounded-2xl p-4 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle size={16} className="shrink-0" />
          {actionSuccessMsg}
        </div>
      )}

      {actionErrorMsg && (
        <div className="bg-red-950/40 border border-red-900/60 text-red-400 rounded-2xl p-4 text-xs flex items-center gap-2 animate-fade-in">
          <AlertCircle size={16} className="shrink-0" />
          {actionErrorMsg}
        </div>
      )}

      {/* Grid Tabs panel Selection */}
      <div className="flex flex-wrap gap-2.5 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('products')}
          className={`flex items-center gap-2 px-4.5 py-3 rounded-xl transition-all ${
            activeTab === 'products'
              ? 'bg-gold-500 text-charcoal-900 shadow-md shadow-gold-500/10 font-bold'
              : 'bg-charcoal-800 border border-charcoal-700 text-charcoal-300 hover:text-white'
          }`}
        >
          <Package size={15} />
          Products Catalog ({products.length})
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4.5 py-3 rounded-xl transition-all ${
            activeTab === 'orders'
              ? 'bg-gold-500 text-charcoal-900 shadow-md shadow-gold-500/10 font-bold'
              : 'bg-charcoal-800 border border-charcoal-700 text-charcoal-300 hover:text-white'
          }`}
        >
          <ClipboardList size={15} />
          Orders Registry ({orders.length})
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4.5 py-3 rounded-xl transition-all ${
            activeTab === 'users'
              ? 'bg-gold-500 text-charcoal-900 shadow-md shadow-gold-500/10 font-bold'
              : 'bg-charcoal-800 border border-charcoal-700 text-charcoal-300 hover:text-white'
          }`}
        >
          <Users size={15} />
          Registered Users ({users.length})
        </button>

        <button
          onClick={() => setActiveTab('whatsapp')}
          className={`flex items-center gap-2 px-4.5 py-3 rounded-xl transition-all ${
            activeTab === 'whatsapp'
              ? 'bg-gold-500 text-charcoal-900 shadow-md shadow-gold-500/10 font-bold animate-pulse'
              : 'bg-charcoal-800 border border-charcoal-700 text-charcoal-300 hover:text-white'
          }`}
        >
          <MessageSquare size={15} />
          WhatsApp Pending ({whatsappPendingOrders.length})
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4.5 py-3 rounded-xl transition-all ${
            activeTab === 'settings'
              ? 'bg-gold-500 text-charcoal-900 shadow-md shadow-gold-500/10 font-bold'
              : 'bg-charcoal-800 border border-charcoal-700 text-charcoal-300 hover:text-white'
          }`}
        >
          <Edit size={15} />
          Site Banner & Footer
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin h-7 w-7 border-4 border-gold-500 border-t-transparent rounded-full mb-2"></div>
          <p className="text-xs text-charcoal-400">Syncing database data collections...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-10">
          
          {/* TAB 1: Products Catalog Editor */}
          {activeTab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left Column: Product Add/Edit Form */}
              <div id="product-form-anchor" className="lg:col-span-5 bg-charcoal-800/30 border border-charcoal-800 rounded-2xl p-6 space-y-5">
                <h3 className="text-base font-display font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-charcoal-800 pb-3">
                  <Plus size={16} className="text-gold-500" />
                  {isEditingProduct ? 'Edit Gadget Specs' : 'Register New Gadget'}
                </h3>

                <form onSubmit={handleProductSubmit} className="space-y-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-charcoal-400 uppercase tracking-wider">Device Model Name</label>
                    <input
                      required
                      type="text"
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="e.g. iPhone 15 Pro Max, 256GB"
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50"
                    />
                  </div>

                  {/* Brand & Category */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-charcoal-400 uppercase tracking-wider">Brand Name</label>
                      <select
                        value={pBrand}
                        onChange={(e) => setPBrand(e.target.value)}
                        className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-semibold cursor-pointer"
                      >
                        {['Apple', 'Samsung', 'Infinix', 'Tecno', 'HP', 'Dell', 'MacBook', 'Sony', 'Playstation'].map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-charcoal-400 uppercase tracking-wider">Category</label>
                      <select
                        value={pCategory}
                        onChange={(e) => setPCategory(e.target.value)}
                        className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-semibold cursor-pointer"
                      >
                        {['iPhone', 'Android', 'Laptops', 'Airpods', 'Smart Watch', 'Playstation', 'Accessories', 'Chargers', 'Screen Protectors'].map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Price & Stock */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-charcoal-400 uppercase tracking-wider">Price (₦ Naira)</label>
                      <input
                        required
                        type="number"
                        min={0}
                        value={pPrice}
                        onChange={(e) => setPPrice(Number(e.target.value))}
                        className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-charcoal-400 uppercase tracking-wider">Stock Units</label>
                      <input
                        required
                        type="number"
                        min={0}
                        value={pStock}
                        onChange={(e) => setPStock(Number(e.target.value))}
                        className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-mono"
                      />
                    </div>
                  </div>

                  {/* Photo Image File Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-charcoal-400 uppercase tracking-wider">Upload Product Image</label>
                    <div className="relative flex items-center justify-center border border-dashed border-charcoal-700 hover:border-gold-500/40 rounded-xl p-3 bg-charcoal-800/45 cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <div className="text-center text-xs space-y-1 text-charcoal-400 font-sans pointer-events-none">
                        <Upload size={18} className="mx-auto text-gold-500" />
                        <p>{uploadingImage ? 'Uploading photo...' : 'Drag & Drop or Click to Upload image'}</p>
                        <p className="text-[9px] text-charcoal-500">*Target bucket: product-images</p>
                      </div>
                    </div>
                  </div>

                  {/* Image URL fallback/input */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-charcoal-400 uppercase tracking-wider">Or Image URL directly</label>
                    <input
                      type="text"
                      value={pImageUrl}
                      onChange={(e) => setPImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-mono"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-charcoal-400 uppercase tracking-wider">Specs & Description</label>
                    <textarea
                      required
                      rows={4}
                      value={pDescription}
                      onChange={(e) => setPDescription(e.target.value)}
                      placeholder="Titanium design, dual sim, pristine brand new..."
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 leading-relaxed"
                    />
                  </div>

                  {/* Featured Status Checkbox */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="feat-checkbox"
                      checked={pIsFeatured}
                      onChange={(e) => setPIsFeatured(e.target.checked)}
                      className="rounded bg-charcoal-800 border-charcoal-700 text-gold-500 focus:ring-gold-500 h-4 w-4"
                    />
                    <label htmlFor="feat-checkbox" className="text-xs text-charcoal-200 select-none cursor-pointer">
                      Mark as <span className="text-gold-400 font-bold uppercase">Featured Hot Deal</span> (shows on landing hero lists)
                    </label>
                  </div>

                  {/* Form Actions */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={clearProductForm}
                      className="border border-charcoal-700 text-charcoal-300 hover:text-white rounded-xl text-xs font-semibold py-2.5"
                    >
                      Clear Spec Fields
                    </button>
                    <button
                      type="submit"
                      disabled={uploadingImage}
                      className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-bold rounded-xl text-xs py-2.5"
                    >
                      {isEditingProduct ? 'Save Specs Changes' : 'Confirm New Gadget'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column: Products List Table */}
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-base font-display font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-charcoal-800 pb-3">
                  <Package size={16} className="text-gold-500" />
                  Product Inventory list ({products.length})
                </h3>

                <div className="bg-charcoal-800/20 border border-charcoal-800 rounded-2xl overflow-hidden">
                  <div className="divide-y divide-charcoal-800 max-h-[600px] overflow-y-auto">
                    {products.map((prod) => (
                      <div key={prod.id} className="p-4 flex items-center justify-between text-xs hover:bg-charcoal-800/10 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 bg-charcoal-900 border border-charcoal-800 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                            <img src={prod.image_url} alt="gadget" className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-gold-500 uppercase tracking-widest">{prod.brand} &bull; {prod.category}</span>
                            <h4 className="font-bold text-white font-display text-sm leading-tight">{prod.name}</h4>
                            <p className="text-charcoal-400 text-[10px] mt-0.5">Price: <span className="text-white font-semibold font-mono">₦{prod.price.toLocaleString()}</span> &bull; Stock: <span className="text-white font-semibold font-mono">{prod.stock}</span></p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {deleteConfirmId === prod.id ? (
                            <div className="flex items-center gap-1.5 bg-red-950/40 border border-red-500/30 rounded-lg p-1 animate-pulse">
                              <span className="text-[10px] text-red-400 font-semibold px-1">Delete?</span>
                              <button
                                onClick={() => handleDeleteProduct(prod.id, prod.name)}
                                className="bg-red-500 hover:bg-red-600 text-white font-bold text-[9px] px-2 py-1 rounded cursor-pointer transition-colors"
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="bg-charcoal-800 hover:bg-charcoal-700 text-charcoal-300 hover:text-white font-bold text-[9px] px-2 py-1 rounded cursor-pointer transition-colors"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <>
                              {/* Edit */}
                              <button
                                onClick={() => triggerEditProduct(prod)}
                                className="bg-charcoal-800 hover:bg-charcoal-700 text-gold-500 border border-charcoal-700 hover:border-gold-500/35 p-2 rounded-lg transition-colors cursor-pointer"
                                title="Edit specs"
                              >
                                <Edit size={13} />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => setDeleteConfirmId(prod.id)}
                                className="bg-charcoal-850 hover:bg-red-950/40 text-red-400 border border-charcoal-800 hover:border-red-900/40 p-2 rounded-lg transition-colors cursor-pointer"
                                title="Delete gadget"
                              >
                                <Trash2 size={13} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Orders Registry */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h3 className="text-base font-display font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-charcoal-800 pb-3">
                <ClipboardList size={16} className="text-gold-500" />
                All Customer Orders Registry ({orders.length})
              </h3>

              {orders.length > 0 ? (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div key={order.id} className="bg-charcoal-800/20 border border-charcoal-800 rounded-2xl overflow-hidden shadow-sm">
                      {/* Top Header bar details */}
                      <div className="bg-charcoal-800 border-b border-charcoal-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                        <div className="grid grid-cols-2 sm:flex sm:items-center gap-x-6 gap-y-1 font-sans">
                          <div>
                            <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">Reference ID</span>
                            <span className="text-white font-mono font-bold select-all">{order.id}</span>
                          </div>
                          <div className="sm:border-l sm:border-charcoal-700 sm:pl-6">
                            <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">Customer</span>
                            <span className="text-charcoal-300 font-bold uppercase">{order.profiles?.full_name || 'Verified Customer'}</span>
                          </div>
                          <div className="sm:border-l sm:border-charcoal-700 sm:pl-6">
                            <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">Phone & Address</span>
                            <span className="text-charcoal-300 font-semibold">{order.phone || '+234...'}</span>
                          </div>
                        </div>

                        {/* Status updating actions */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                          <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">Fulfillment</span>
                          <div className="flex gap-2">
                            {getStatusBadge(order.status)}
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order.id, order.status, e.target.value as Order['status'])}
                              className="bg-charcoal-900 border border-charcoal-750 text-white rounded px-2.5 py-0.5 text-[10px] font-semibold focus:outline-none"
                            >
                              <option value="pending">pending</option>
                              <option value="whatsapp_pending">whatsapp_pending</option>
                              <option value="paid">paid</option>
                              <option value="shipped">shipped</option>
                              <option value="delivered">delivered</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Items details */}
                      <div className="px-6 py-3 divide-y divide-charcoal-800/40">
                        {order.order_items?.map((item: any) => (
                          <div key={item.id} className="py-2 flex items-center justify-between text-xs">
                            <div className="flex gap-3 items-center">
                              <div className="h-8 w-8 bg-charcoal-900 border border-charcoal-800 rounded overflow-hidden shrink-0">
                                <img src={item.product?.image_url} className="h-full w-full object-cover" />
                              </div>
                              <span className="text-white font-bold">{item.product?.name || 'Vetted Gadget'} (Qty: {item.quantity})</span>
                            </div>
                            <span className="text-charcoal-400 font-semibold">₦{((item.price || 0) * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>

                      {/* Bottom row summary */}
                      <div className="bg-charcoal-900 px-6 py-3 border-t border-charcoal-800/60 flex items-center justify-between text-xs">
                        <span className="text-charcoal-400">Method: <span className="text-white font-bold uppercase">{order.payment_method}</span> &bull; Address: <span className="text-white">{order.shipping_address}</span></span>
                        <span className="text-white font-semibold">Total Amount: <span className="text-gold-500 font-bold ml-1">₦{order.total_amount.toLocaleString()}</span></span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-xs text-charcoal-500">No client orders recorded on DB records yet.</div>
              )}
          </div>
          )}

          {/* TAB 3: Registered Users Ledger */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <h3 className="text-base font-display font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-charcoal-800 pb-3">
                <Users size={16} className="text-gold-500" />
                Vetted Clients & Profiles Directory ({users.length})
              </h3>

              <div className="bg-charcoal-800/20 border border-charcoal-800 rounded-2xl overflow-hidden">
                <div className="divide-y divide-charcoal-800 max-h-[500px] overflow-y-auto">
                  {users.map((profile) => (
                    <div key={profile.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs hover:bg-charcoal-800/10 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-gold-500/10 text-gold-500 rounded-full flex items-center justify-center font-bold font-display text-sm">
                          {(profile.full_name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-sm">{profile.full_name || 'No Profile Name'}</h4>
                          <p className="text-charcoal-400 text-[10px] mt-0.5">Address: <span className="text-white">{profile.address || 'N/A'}</span> &bull; Phone: <span className="text-white">{profile.phone || 'N/A'}</span></p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          profile.is_admin ? 'bg-gold-500 text-charcoal-900' : 'bg-charcoal-800 text-charcoal-400'
                        }`}>
                          {profile.is_admin ? 'NGH Admin' : 'Client Customer'}
                        </span>

                        {/* Toggle Admin role */}
                        <button
                          onClick={() => handleToggleAdminStatus(profile.id, profile.is_admin)}
                          className="bg-charcoal-800 hover:bg-charcoal-700 text-gold-500 text-[10px] border border-charcoal-700 py-1.5 px-3 rounded-xl transition-all cursor-pointer font-bold uppercase tracking-wider"
                        >
                          Toggle Access
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: WhatsApp Orders Logs */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-6">
              <h3 className="text-base font-display font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-charcoal-800 pb-3">
                <MessageSquare size={16} className="text-gold-500" />
                WhatsApp Pending Fulfillment Queue ({whatsappPendingOrders.length})
              </h3>

              <p className="text-xs text-charcoal-400 leading-relaxed max-w-lg">
                These order records require administrative attention. Reach out manually via phone call or WhatsApp query to complete bank transfer validation, grade stock levels, and arrange logistics packing.
              </p>

              {whatsappPendingOrders.length > 0 ? (
                <div className="space-y-6">
                  {whatsappPendingOrders.map((order) => (
                    <div key={order.id} className="bg-charcoal-800/20 border border-charcoal-800 rounded-2xl overflow-hidden shadow-sm">
                      {/* Header */}
                      <div className="bg-charcoal-800 border-b border-charcoal-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div>
                          <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">Reference Reference</span>
                          <span className="text-white font-mono font-bold select-all">{order.id}</span>
                        </div>
                        <div className="sm:border-l sm:border-charcoal-700 sm:pl-6">
                          <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">User Profile</span>
                          <span className="text-charcoal-300 font-bold">{order.profiles?.full_name || 'Vetted Client'}</span>
                        </div>
                        <div className="sm:border-l sm:border-charcoal-700 sm:pl-6">
                          <span className="text-charcoal-500 uppercase font-bold text-[9px] tracking-wider block">Phone Contacts</span>
                          <span className="text-gold-400 font-semibold font-mono">{order.phone || '+234...'}</span>
                        </div>
                        <div className="text-right shrink-0">
                          {getStatusBadge(order.status)}
                        </div>
                      </div>

                      {/* Items */}
                      <div className="px-6 py-3 divide-y divide-charcoal-800/40 text-xs">
                        {order.order_items?.map((item: any) => (
                          <div key={item.id} className="py-2 flex justify-between">
                            <span className="text-white font-bold">{item.product?.name || 'Vetted Gadget'} (Qty: {item.quantity})</span>
                            <span className="text-charcoal-400">₦{((item.price || 0) * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>

                      {/* Summary footer */}
                      <div className="bg-charcoal-900 px-6 py-3 border-t border-charcoal-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <span className="text-charcoal-400">Delivery Target: <span className="text-white font-medium">{order.shipping_address}</span></span>
                        
                        {/* Direct action to initiate chat callback */}
                        <div className="flex gap-2 shrink-0 items-center">
                          <a
                            href={`https://wa.me/${order.phone?.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi, I am contacting you from Nelly Gadget Hub - NGH regarding your pending order ID: ${order.id}.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 text-[10px] uppercase tracking-wider"
                          >
                            <MessageSquare size={12} />
                            Chat Customer
                          </a>
                          <button
                            onClick={() => handleUpdateOrderStatus(order.id, order.status, 'paid')}
                            className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-bold py-1.5 px-3 rounded-lg text-[10px] uppercase tracking-wider"
                          >
                            Approve Payment
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-xs text-charcoal-500 border border-dashed border-charcoal-850 rounded-2xl">
                  Clear! No active WhatsApp pending orders require manual phone coordination.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: Site Settings Editor */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Hero Settings */}
              <div className="bg-charcoal-800/30 border border-charcoal-800 rounded-2xl p-6 space-y-6">
                <div>
                  <h3 className="text-base font-display font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-charcoal-800 pb-3">
                    <Sparkles size={16} className="text-gold-500 animate-pulse" />
                    Hero Section Configuration
                  </h3>
                  <p className="text-xs text-charcoal-400 mt-1.5">Manage badge tagline, headers, brand description, and metrics.</p>
                </div>

                <form onSubmit={handleSaveHeroSettings} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider">Accent Tagline Badge</label>
                    <input
                      required
                      type="text"
                      value={heroBadge}
                      onChange={(e) => setHeroBadge(e.target.value)}
                      placeholder="e.g. Nigeria's #1 Premium Gadget Retailer"
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider">Hero Main Header Title</label>
                    <input
                      required
                      type="text"
                      value={heroTitle}
                      onChange={(e) => setHeroTitle(e.target.value)}
                      placeholder="e.g. Nelly Gadget Hub - NGH"
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-bold text-gold-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider">Hero Subtitle Highlight</label>
                    <input
                      required
                      type="text"
                      value={heroSubtitle}
                      onChange={(e) => setHeroSubtitle(e.target.value)}
                      placeholder="e.g. iPhones, MacBooks, Playstation, Airpods & More"
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider">Brand Story Description Text</label>
                    <textarea
                      required
                      rows={4}
                      value={heroDescription}
                      onChange={(e) => setHeroDescription(e.target.value)}
                      placeholder="e.g. Discover pristine iPhones, high-powered Android devices..."
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 resize-y font-normal leading-relaxed text-charcoal-300"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider">Promo Graphic Image URL</label>
                    <input
                      required
                      type="text"
                      value={heroImageUrl}
                      onChange={(e) => setHeroImageUrl(e.target.value)}
                      placeholder="e.g. https://images.unsplash.com/..."
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-mono text-[11px]"
                    />
                  </div>

                  {/* Micro stats grid */}
                  <div className="border-t border-charcoal-800/80 pt-4 mt-2">
                    <label className="text-[10px] font-bold text-charcoal-400 uppercase tracking-widest block mb-2.5">Homepage Stats Display</label>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1 bg-charcoal-900/40 p-2 border border-charcoal-800 rounded-xl">
                        <span className="text-[9px] text-charcoal-400 font-bold uppercase block">Stat 1</span>
                        <input type="text" value={heroStat1Val} onChange={(e) => setHeroStat1Val(e.target.value)} className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-lg px-2 py-1 text-xs font-bold font-mono" />
                        <input type="text" value={heroStat1Lbl} onChange={(e) => setHeroStat1Lbl(e.target.value)} className="w-full bg-charcoal-850 border border-charcoal-800 text-charcoal-400 rounded-lg px-2 py-0.5 text-[9px] mt-1" />
                      </div>
                      <div className="space-y-1 bg-charcoal-900/40 p-2 border border-charcoal-800 rounded-xl">
                        <span className="text-[9px] text-charcoal-400 font-bold uppercase block">Stat 2</span>
                        <input type="text" value={heroStat2Val} onChange={(e) => setHeroStat2Val(e.target.value)} className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-lg px-2 py-1 text-xs font-bold font-mono" />
                        <input type="text" value={heroStat2Lbl} onChange={(e) => setHeroStat2Lbl(e.target.value)} className="w-full bg-charcoal-850 border border-charcoal-800 text-charcoal-400 rounded-lg px-2 py-0.5 text-[9px] mt-1" />
                      </div>
                      <div className="space-y-1 bg-charcoal-900/40 p-2 border border-charcoal-800 rounded-xl">
                        <span className="text-[9px] text-charcoal-400 font-bold uppercase block">Stat 3</span>
                        <input type="text" value={heroStat3Val} onChange={(e) => setHeroStat3Val(e.target.value)} className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-lg px-2 py-1 text-xs font-bold font-mono" />
                        <input type="text" value={heroStat3Lbl} onChange={(e) => setHeroStat3Lbl(e.target.value)} className="w-full bg-charcoal-850 border border-charcoal-800 text-charcoal-400 rounded-lg px-2 py-0.5 text-[9px] mt-1" />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider cursor-pointer transition-all hover:shadow-lg hover:shadow-gold-500/10 mt-3"
                  >
                    Update Hero Banner
                  </button>
                </form>
              </div>

              {/* Footer Settings */}
              <div className="bg-charcoal-800/30 border border-charcoal-800 rounded-2xl p-6 space-y-6">
                <div>
                  <h3 className="text-base font-display font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-charcoal-800 pb-3">
                    <ShieldCheck size={16} className="text-gold-500" />
                    Footer Details Configuration
                  </h3>
                  <p className="text-xs text-charcoal-400 mt-1.5">Manage store head office address, island branch locations, phone numbers, and emails.</p>
                </div>

                <form onSubmit={handleSaveFooterSettings} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider">Store Location Addresses</label>
                    <textarea
                      required
                      rows={5}
                      value={footerAddress}
                      onChange={(e) => setFooterAddress(e.target.value)}
                      placeholder="e.g. 45 Allen Avenue, Ikeja, Lagos State / 12 Marina Boulevard, Lagos Island"
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 resize-y leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider">Store Contact Phones</label>
                    <input
                      required
                      type="text"
                      value={footerPhone}
                      onChange={(e) => setFooterPhone(e.target.value)}
                      placeholder="e.g. +234 803 123 4567, +234 812 345 6789"
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider">In-Store Support Email</label>
                    <input
                      required
                      type="email"
                      value={footerEmail}
                      onChange={(e) => setFooterEmail(e.target.value)}
                      placeholder="e.g. sales@nellygadget.com"
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-charcoal-400 uppercase tracking-wider">Business Operating Hours</label>
                    <input
                      required
                      type="text"
                      value={footerHours}
                      onChange={(e) => setFooterHours(e.target.value)}
                      placeholder="e.g. Mon - Sat: 9:00 AM - 6:00 PM"
                      className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider cursor-pointer transition-all hover:shadow-lg hover:shadow-gold-500/10 mt-3"
                  >
                    Update Footer Details
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
