import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { CartItem, Product } from './types';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Admin from './pages/Admin';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [authLoading, setAuthLoading] = useState(true);

  // 1. Subscribe to User Auth States
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    // Listen to auth state transitions
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Fetch User's Cart directly from Supabase
  const fetchCart = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select('*, product:product_id(*)')
        .eq('user_id', userId);

      if (error) throw error;
      setCartItems(data || []);
    } catch (err) {
      console.error('Error fetching cart:', err);
    }
  };

  // Sync cart query on user login changes
  useEffect(() => {
    if (user) {
      fetchCart(user.id);
    } else {
      setCartItems([]);
    }
  }, [user]);

  // Sync sandbox update events
  useEffect(() => {
    const handleSync = () => {
      if (user) fetchCart(user.id);
    };
    window.addEventListener('supabase_sim_update', handleSync);
    return () => window.removeEventListener('supabase_sim_update', handleSync);
  }, [user]);

  // 3. Cart Modification Action Handlers
  const handleAddToCart = async (product: Product, quantity = 1) => {
    if (!user) {
      alert('Please SIGN IN or REGISTER to add premium gadgets to your online basket.');
      window.location.href = `/login?redirect=shop`;
      return;
    }

    try {
      // Optimistically alert success
      alert(`Pristine grading device added to Cart: ${product.name} (Qty: ${quantity})`);

      // Add to Database cart_items table
      const { error } = await supabase
        .from('cart_items')
        .insert({
          user_id: user.id,
          product_id: product.id,
          quantity: quantity
        });

      if (error) throw error;
      fetchCart(user.id);
    } catch (err) {
      console.error('Error adding to cart:', err);
    }
  };

  const handleUpdateQuantity = async (cartItemId: string, newQuantity: number) => {
    if (!user) return;
    try {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', cartItemId);

      if (error) throw error;
      fetchCart(user.id);
    } catch (err) {
      console.error('Error updating quantity:', err);
    }
  };

  const handleRemoveItem = async (cartItemId: string) => {
    if (!user) return;
    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', cartItemId);

      if (error) throw error;
      fetchCart(user.id);
    } catch (err) {
      console.error('Error removing cart item:', err);
    }
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setCartItems([]);
    alert('Logged out successfully.');
  };

  const handleLoginSuccess = (session: any) => {
    setUser(session?.user ?? null);
  };

  const handleProfileUpdate = (fullName: string) => {
    if (user) {
      setUser({
        ...user,
        user_metadata: {
          ...user.user_metadata,
          full_name: fullName
        }
      });
    }
  };

  // Cart badge counts
  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-charcoal-900 flex items-center justify-center text-center">
        <div>
          <div className="animate-spin h-9 w-9 border-4 border-gold-500 border-t-transparent rounded-full mx-auto mb-3"></div>
          <p className="text-xs text-charcoal-400">Syncing security clearance...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-charcoal-900 text-charcoal-100 selection:bg-gold-500 selection:text-charcoal-900">
        
        {/* Navigation Head */}
        <Navbar cartCount={totalCartCount} user={user} onLogout={handleLogout} />

        {/* Viewport content */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home onAddToCart={handleAddToCart} />} />
            <Route path="/shop" element={<Shop onAddToCart={handleAddToCart} />} />
            <Route path="/product/:id" element={<ProductDetail onAddToCart={handleAddToCart} user={user} />} />
            <Route path="/cart" element={<Cart cartItems={cartItems} onUpdateQuantity={handleUpdateQuantity} onRemoveItem={handleRemoveItem} user={user} />} />
            
            {/* Protected Routes */}
            <Route
              path="/checkout"
              element={user ? <Checkout cartItems={cartItems} user={user} onClearCart={handleClearCart} /> : <Navigate to="/login?redirect=cart" />}
            />
            <Route
              path="/dashboard"
              element={user ? <Dashboard user={user} onProfileUpdate={handleProfileUpdate} /> : <Navigate to="/login" />}
            />
            <Route
              path="/admin"
              element={(user?.user_metadata?.is_admin || 
                        user?.email === 'chaptonstone@gmail.com' || 
                        user?.email === 'oniellcharles@gmail.com' || 
                        user?.email === 'admin@nellygadget.com') ? <Admin user={user} /> : <Navigate to="/dashboard" />}
            />

            {/* Auth Routes */}
            <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
            <Route path="/signup" element={<Signup onSignupSuccess={handleLoginSuccess} />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Brand Footer */}
        <Footer />
      </div>
    </BrowserRouter>
  );
}
