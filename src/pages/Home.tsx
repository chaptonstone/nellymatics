import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Smartphone, Truck, RefreshCw, Star, ArrowUpRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { fetchHeroSettings, HeroSettings, DEFAULT_HERO } from '../lib/settings';

interface HomeProps {
  onAddToCart: (product: Product) => void;
}

export default function Home({ onAddToCart }: HomeProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroSettings, setHeroSettings] = useState<HeroSettings>(DEFAULT_HERO);

  useEffect(() => {
    async function fetchAllProducts() {
      try {
        setLoading(true);
        // Fetch all products to group them in featured sections
        const { data, error } = await supabase
          .from('products')
          .select('*');

        if (error) throw error;
        setProducts(data || []);
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchAllProducts();

    async function loadHero() {
      const data = await fetchHeroSettings();
      setHeroSettings(data);
    }
    loadHero();

    // Listen to local sandbox database modifications dynamically
    const handleSync = () => fetchAllProducts();
    window.addEventListener('supabase_sim_update', handleSync);

    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.key === 'hero') {
        setHeroSettings(customEvent.detail.value);
      }
    };
    window.addEventListener('site_settings_updated', handleUpdate);

    return () => {
      window.removeEventListener('supabase_sim_update', handleSync);
      window.removeEventListener('site_settings_updated', handleUpdate);
    };
  }, []);

  // Filter products client-side for requested custom sections
  const hotIphones = products.filter(p => p.category === 'iPhone').slice(0, 4);
  const macbookDeals = products.filter(p => p.category === 'Laptops' && p.brand === 'MacBook').slice(0, 4);
  const gamingZone = products.filter(p => p.category === 'Playstation').slice(0, 4);
  const wearables = products.filter(p => p.category === 'Smart Watch').slice(0, 4);

  return (
    <div id="home-page" className="space-y-20 pb-20">
      {/* Hero Header Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-charcoal-900 via-charcoal-900 to-charcoal-950 py-16 sm:py-24 border-b border-charcoal-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gold-500/10 via-transparent to-transparent opacity-40"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero text */}
          <div className="space-y-6 lg:col-span-7">
            {heroSettings.badge && (
              <div className="inline-flex items-center gap-2 bg-gold-500/10 border border-gold-500/30 text-gold-400 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider animate-pulse">
                <Star size={12} className="fill-gold-400" />
                {heroSettings.badge}
              </div>
            )}
            
            <h1 className="text-3xl sm:text-5xl font-display font-extrabold text-white tracking-tight leading-[1.15]">
              {heroSettings.title}<br />
              <span className="bg-gradient-to-r from-gold-400 via-gold-500 to-gold-300 bg-clip-text text-transparent text-xl sm:text-3xl font-bold mt-2.5 block">
                {heroSettings.subtitle}
              </span>
            </h1>
            
            <p className="text-base sm:text-lg text-charcoal-300 max-w-xl leading-relaxed">
              {heroSettings.description}
            </p>
            
            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                to="/shop"
                className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-bold px-8 py-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 hover:shadow-xl hover:shadow-gold-500/20 group"
              >
                Shop Now
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#why-choose-us"
                className="border border-charcoal-700 hover:border-gold-500/40 text-white font-semibold px-8 py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-charcoal-800 transition-colors duration-200"
              >
                Learn More
              </a>
            </div>

            {/* Micro stats */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-charcoal-800/80 max-w-lg">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white font-display">{heroSettings.stat_1_val}</p>
                <p className="text-xs text-charcoal-400">{heroSettings.stat_1_lbl}</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white font-display">{heroSettings.stat_2_val}</p>
                <p className="text-xs text-charcoal-400">{heroSettings.stat_2_lbl}</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white font-display">{heroSettings.stat_3_val}</p>
                <p className="text-xs text-charcoal-400">{heroSettings.stat_3_lbl}</p>
              </div>
            </div>
          </div>

          {/* Hero mockup/art */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-gold-500 to-gold-300 opacity-20 blur-xl"></div>
            <div className="relative bg-charcoal-800 border border-charcoal-700 p-3 rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden">
              <img
                src={heroSettings.image_url || "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80"}
                alt="Elite iPhone Mockup"
                className="rounded-2xl w-full h-80 object-cover"
              />
              <div className="absolute bottom-6 left-6 right-6 bg-charcoal-900/90 backdrop-blur-md border border-charcoal-700/60 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-gold-500 uppercase tracking-widest">Featured Hub Pick</p>
                  <h4 className="font-display font-bold text-white text-sm">Prism Premium</h4>
                  <p className="text-xs text-charcoal-300 font-bold mt-0.5">Top Sellers</p>
                </div>
                <Link
                  to="/shop"
                  className="bg-gold-500 text-charcoal-900 p-2.5 rounded-lg hover:bg-gold-600 transition-colors"
                >
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Hot iPhones Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-charcoal-800 pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-gold-500 uppercase tracking-widest">Premium Selection</p>
            <h2 className="text-3xl font-display font-bold text-white">Hot iPhones</h2>
          </div>
          <Link
            to="/shop?category=iPhone"
            className="text-gold-500 hover:text-gold-400 font-semibold text-sm flex items-center gap-1 mt-2 md:mt-0 transition-colors group"
          >
            View All iPhones
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-charcoal-800 border border-charcoal-700 rounded-2xl h-96 animate-pulse"></div>
            ))}
          </div>
        ) : hotIphones.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {hotIphones.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-charcoal-800/30 rounded-2xl border border-charcoal-800">
            <p className="text-charcoal-400 text-xs">No active iPhone offers found.</p>
          </div>
        )}
      </section>

      {/* 2. MacBook Deals Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-charcoal-800 pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-gold-500 uppercase tracking-widest">Supercharged Computing</p>
            <h2 className="text-3xl font-display font-bold text-white">MacBook Deals</h2>
          </div>
          <Link
            to="/shop?category=Laptops"
            className="text-gold-500 hover:text-gold-400 font-semibold text-sm flex items-center gap-1 mt-2 md:mt-0 transition-colors group"
          >
            View All Laptops
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-charcoal-800 border border-charcoal-700 rounded-2xl h-96 animate-pulse"></div>
            ))}
          </div>
        ) : macbookDeals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {macbookDeals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-charcoal-800/30 rounded-2xl border border-charcoal-800">
            <p className="text-charcoal-400 text-xs">No MacBook deals available at the moment.</p>
          </div>
        )}
      </section>

      {/* 3. Gaming Zone - Playstation Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-charcoal-800 pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-gold-500 uppercase tracking-widest">Next-Gen Immersion</p>
            <h2 className="text-3xl font-display font-bold text-white">Gaming Zone - Playstation</h2>
          </div>
          <Link
            to="/shop?category=Playstation"
            className="text-gold-500 hover:text-gold-400 font-semibold text-sm flex items-center gap-1 mt-2 md:mt-0 transition-colors group"
          >
            View Gaming Catalog
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-charcoal-800 border border-charcoal-700 rounded-2xl h-96 animate-pulse"></div>
            ))}
          </div>
        ) : gamingZone.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {gamingZone.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-charcoal-800/30 rounded-2xl border border-charcoal-800">
            <p className="text-charcoal-400 text-xs">No PlayStation stock currently indexed.</p>
          </div>
        )}
      </section>

      {/* 4. Wearables Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-charcoal-800 pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-gold-500 uppercase tracking-widest">Smart Diagnostics</p>
            <h2 className="text-3xl font-display font-bold text-white">Wearables</h2>
          </div>
          <Link
            to="/shop?category=Smart Watch"
            className="text-gold-500 hover:text-gold-400 font-semibold text-sm flex items-center gap-1 mt-2 md:mt-0 transition-colors group"
          >
            View Smart Watches
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-charcoal-800 border border-charcoal-700 rounded-2xl h-96 animate-pulse"></div>
            ))}
          </div>
        ) : wearables.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wearables.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-charcoal-800/30 rounded-2xl border border-charcoal-800">
            <p className="text-charcoal-400 text-xs">No smart wearables available at the moment.</p>
          </div>
        )}
      </section>

      {/* Why Choose Us Section */}
      <section id="why-choose-us" className="bg-charcoal-950 py-16 sm:py-20 border-y border-charcoal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs font-bold text-gold-500 uppercase tracking-widest">Nelly Gadget Hub Standard</p>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-white">
              Why Nigeria Shops with NGH
            </h2>
            <p className="text-sm text-charcoal-400">
              We stand apart through our commitment to quality, verified Escrow integration, and lightning-fast logistics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-charcoal-900 border border-charcoal-800 p-8 rounded-2xl space-y-4 hover:border-gold-500/20 transition-colors">
              <div className="h-12 w-12 bg-gold-500/10 text-gold-500 rounded-xl flex items-center justify-center">
                <ShieldCheck size={26} />
              </div>
              <h3 className="text-xl font-bold text-white font-display">Pristine Warranty</h3>
              <p className="text-sm text-charcoal-400 leading-relaxed">
                Every smartphone is vetted by certified NGH engineers. We back brand-new items with official manufacturer coverage, and UK-Used devices with a direct 30-day replacement warranty.
              </p>
            </div>

            <div className="bg-charcoal-900 border border-charcoal-800 p-8 rounded-2xl space-y-4 hover:border-gold-500/20 transition-colors">
              <div className="h-12 w-12 bg-gold-500/10 text-gold-500 rounded-xl flex items-center justify-center">
                <RefreshCw size={24} />
              </div>
              <h3 className="text-xl font-bold text-white font-display">Frictionless Swap Deals</h3>
              <p className="text-sm text-charcoal-400 leading-relaxed">
                Tired of your old device? Visit our outlets or submit details online to securely trade in your current iPhone or Android phone for an immediate premium upgrade with zero delays.
              </p>
            </div>

            <div className="bg-charcoal-900 border border-charcoal-800 p-8 rounded-2xl space-y-4 hover:border-gold-500/20 transition-colors">
              <div className="h-12 w-12 bg-gold-500/10 text-gold-500 rounded-xl flex items-center justify-center">
                <Truck size={24} />
              </div>
              <h3 className="text-xl font-bold text-white font-display">Nationwide Logistics</h3>
              <p className="text-sm text-charcoal-400 leading-relaxed">
                We handle fully insured, door-to-door delivery. Receive same-day delivery inside Lagos and environs, or guaranteed 24-to-48 hour delivery in Abuja, Port Harcourt, and other states.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories Grid (Inspirational banner) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/shop?category=iPhone" className="relative group overflow-hidden rounded-2xl h-56 border border-charcoal-800 hover:border-gold-500/20 transition-all">
          <img src="https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=500&auto=format&fit=crop&q=60" className="w-full h-full object-cover brightness-50 group-hover:scale-105 transition-transform duration-500" alt="iPhone Category" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/40 to-transparent p-6 flex flex-col justify-end">
            <h3 className="text-xl font-bold text-white font-display">iPhones</h3>
            <p className="text-xs text-gold-400 font-semibold mt-1 group-hover:underline">Explore Apple models &rarr;</p>
          </div>
        </Link>
        <Link to="/shop?category=Android" className="relative group overflow-hidden rounded-2xl h-56 border border-charcoal-800 hover:border-gold-500/20 transition-all">
          <img src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=60" className="w-full h-full object-cover brightness-50 group-hover:scale-105 transition-transform duration-500" alt="Android Category" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/40 to-transparent p-6 flex flex-col justify-end">
            <h3 className="text-xl font-bold text-white font-display">Android Phones</h3>
            <p className="text-xs text-gold-400 font-semibold mt-1 group-hover:underline">Explore Samsung, Pixel, Infinix &rarr;</p>
          </div>
        </Link>
        <Link to="/shop?category=Accessories" className="relative group overflow-hidden rounded-2xl h-56 border border-charcoal-800 hover:border-gold-500/20 transition-all">
          <img src="https://images.unsplash.com/photo-1588449668365-d15e397f6787?w=500&auto=format&fit=crop&q=60" className="w-full h-full object-cover brightness-50 group-hover:scale-105 transition-transform duration-500" alt="Accessories Category" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/40 to-transparent p-6 flex flex-col justify-end">
            <h3 className="text-xl font-bold text-white font-display">Premium Accessories</h3>
            <p className="text-xs text-gold-400 font-semibold mt-1 group-hover:underline">Explore Chargers, Audio, Cases &rarr;</p>
          </div>
        </Link>
      </section>
    </div>
  );
}
