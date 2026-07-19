import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowUpDown, X, Layers, Award } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';

interface ShopProps {
  onAddToCart: (product: Product) => void;
}

export default function Shop({ onAddToCart }: ShopProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [maxPrice, setMaxPrice] = useState(2000000);
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'price-asc', 'price-desc', 'name-asc'

  // Sync category state with search query param
  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam) {
      setSelectedCategory(catParam);
    }
  }, [searchParams]);

  // Fetch products from database
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        let query = supabase.from('products').select('*');

        const { data, error } = await query;
        if (error) throw error;
        setProducts(data || []);
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();

    // Listen to local sandbox database modifications dynamically
    const handleSync = () => fetchProducts();
    window.addEventListener('supabase_sim_update', handleSync);
    return () => window.removeEventListener('supabase_sim_update', handleSync);
  }, []);

  // Filter & Sort Logic (performed client-side for ultra-fast instantaneous filtering!)
  const filteredProducts = products
    .filter((product) => {
      // 1. Search Query
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.description.toLowerCase().includes(search.toLowerCase()) ||
        product.brand.toLowerCase().includes(search.toLowerCase());

      // 2. Category Filter
      const matchesCategory =
        selectedCategory === 'All' ||
        product.category.toLowerCase() === selectedCategory.toLowerCase();

      // 3. Brand Filter
      const matchesBrand =
        selectedBrand === 'All' ||
        product.brand.toLowerCase() === selectedBrand.toLowerCase();

      // 4. Price Filter
      const matchesPrice = product.price <= maxPrice;

      return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
    })
    .sort((a, b) => {
      // Sorting
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      return b.id.localeCompare(a.id); // 'newest' default fallback simulation
    });

  // Static curated list of high-fidelity brands matching NGH inventory
  const brands = ['All', 'Apple', 'Samsung', 'Infinix', 'Tecno', 'HP', 'Dell', 'MacBook', 'Sony', 'Playstation'];

  // Helper to clear all filters
  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSelectedBrand('All');
    setMaxPrice(2000000);
    setSortBy('newest');
    setSearchParams({});
  };

  return (
    <div id="shop-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header and Title */}
      <div className="border-b border-charcoal-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-white">
            Pristine Outlets
          </h1>
          <p className="text-sm text-charcoal-400 mt-1">
            Browse through our luxury inventory of premium iPhones, Androids, and charging gadgets.
          </p>
        </div>

        {/* Global Products Count Summary */}
        <span className="bg-charcoal-800 border border-charcoal-700 text-gold-400 font-semibold px-4.5 py-2 rounded-xl text-xs md:self-end">
          Showing {filteredProducts.length} of {products.length} Gadgets
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Side: Desktop Filters Panel */}
        <aside className="lg:col-span-1 space-y-6 bg-charcoal-800/50 border border-charcoal-800 p-6 rounded-2xl h-fit">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-white text-base flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-gold-500" />
              Filter Options
            </h3>
            <button
              onClick={clearFilters}
              className="text-xs text-charcoal-400 hover:text-gold-400 font-semibold transition-colors flex items-center gap-1"
            >
              Reset
              <X size={12} />
            </button>
          </div>

          <hr className="border-charcoal-800" />

          {/* Category Filter */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-charcoal-400 flex items-center gap-1.5">
              <Layers size={12} />
              Category
            </label>
            <div className="flex flex-wrap lg:flex-col gap-1.5 max-h-[250px] lg:max-h-[400px] overflow-y-auto pr-1">
              {['All', 'iPhone', 'Android', 'Laptops', 'Airpods', 'Smart Watch', 'Playstation', 'Accessories', 'Chargers', 'Screen Protectors'].map((cat) => {
                let label = cat;
                if (cat === 'All') label = 'All Gadgets';
                else if (cat === 'iPhone') label = 'iPhones';
                else if (cat === 'Android') label = 'Android Phones';
                else if (cat === 'Laptops') label = 'Laptops';
                else if (cat === 'Airpods') label = 'Airpods';
                else if (cat === 'Smart Watch') label = 'Smart Watches';
                else if (cat === 'Playstation') label = 'Playstations';
                else if (cat === 'Accessories') label = 'Accessories';
                else if (cat === 'Chargers') label = 'Chargers';
                else if (cat === 'Screen Protectors') label = 'Screen Protectors';

                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setSearchParams(cat === 'All' ? {} : { category: cat });
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs text-left font-semibold transition-all duration-200 cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-gold-500 text-charcoal-900 shadow-md shadow-gold-500/10 font-bold'
                        : 'bg-charcoal-900 border border-charcoal-800 text-charcoal-300 hover:border-charcoal-600'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand Filter */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-charcoal-400 flex items-center gap-1.5">
              <Award size={12} />
              Brand Outlets
            </label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full bg-charcoal-900 border border-charcoal-800 text-white rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-gold-500/50 cursor-pointer"
            >
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand === 'All' ? 'All Brands' : brand}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-3.5">
            <div className="flex justify-between items-center text-xs">
              <label className="font-bold uppercase tracking-wider text-charcoal-400">
                Max Budget
              </label>
              <span className="text-gold-400 font-bold font-display text-sm">
                ₦{maxPrice.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={10000}
              max={2000000}
              step={10000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full h-1.5 bg-charcoal-900 rounded-lg appearance-none cursor-pointer accent-gold-500"
            />
            <div className="flex justify-between text-[10px] text-charcoal-500 font-mono">
              <span>₦10,000</span>
              <span>₦2,000,000</span>
            </div>
          </div>
        </aside>

        {/* Right Side: Product Catalog Search and Grid */}
        <main className="lg:col-span-3 space-y-6">
          {/* Search Bar and Sorting Options Row */}
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            {/* Search Input */}
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal-400" size={18} />
              <input
                type="text"
                placeholder="Search iPhones, Androids, Charger accessories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-2xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-gold-500/50 placeholder-charcoal-400"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="relative w-full sm:w-60 flex items-center bg-charcoal-800 border border-charcoal-700 rounded-2xl px-3 py-1">
              <ArrowUpDown size={15} className="text-charcoal-400 mr-2 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-transparent text-charcoal-200 py-2.5 text-xs font-semibold focus:outline-none focus:ring-0 select-none border-none outline-none appearance-none cursor-pointer"
              >
                <option value="newest">Sort by: Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Alphabetical: A-Z</option>
              </select>
            </div>
          </div>

          {/* Grid View */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-charcoal-800 border border-charcoal-700 rounded-2xl h-[420px] animate-pulse"></div>
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-charcoal-800/30 border border-charcoal-800 rounded-2xl">
              <p className="text-charcoal-400 text-sm mb-4">
                No gadgets matched your search or filter requirements.
              </p>
              <button
                onClick={clearFilters}
                className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-bold px-5 py-2.5 rounded-xl text-xs transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
