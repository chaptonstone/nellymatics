import { createClient } from '@supabase/supabase-js';

// Environment variables with any-casting to bypass TypeScript strict definition disputes
export const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
export const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;
export const adminWhatsAppNum = (import.meta as any).env.VITE_ADMIN_WHATSAPP || '2348000000000';
export const paystackPublicKey = (import.meta as any).env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_sample';

// Verify if we have active, non-placeholder credentials
export const isSupabaseConfigured = 
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'https://your-supabase-project.supabase.co' && 
  supabaseAnonKey !== 'your-anon-key';

// Real Supabase client (only initialized if configured to prevent console crashes)
let realSupabase: any = null;
if (isSupabaseConfigured) {
  try {
    realSupabase = createClient(supabaseUrl, supabaseAnonKey);
  } catch (error) {
    console.error('Failed to initialize real Supabase client:', error);
  }
}

// -------------------------------------------------------------
// High-Fidelity Local Simulation for Sandbox / Preview Offline
// -------------------------------------------------------------
const STORAGE_KEY_PREFIX = 'ngh_sim_';

function getSimulatedData<T>(key: string, defaultValue: T): T {
  const data = localStorage.getItem(STORAGE_KEY_PREFIX + key);
  return data ? JSON.parse(data) : defaultValue;
}

function setSimulatedData<T>(key: string, data: T): void {
  localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(data));
  // Dispatch dynamic event for reactive cross-component state synchronization
  window.dispatchEvent(new Event('supabase_sim_update'));
}

// Default Seed Products
const DEFAULT_PRODUCTS = [
  {
    id: 'p1',
    name: 'iPhone 15 Pro Max',
    description: 'Titanium design, A17 Pro chip, customizable Action button, and the most powerful iPhone camera system ever. 256GB, Brand New with Apple Warranty.',
    category: 'iPhone',
    brand: 'Apple',
    price: 1450000,
    stock: 12,
    image_url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=60',
    is_featured: true
  },
  {
    id: 'p2',
    name: 'iPhone 14 Pro',
    description: 'Dynamic Island, 48MP Camera, Always-On display, and A16 Bionic processor. 128GB, Pristine UK-Used condition with 90% Battery Health.',
    category: 'iPhone',
    brand: 'Apple',
    price: 1150000,
    stock: 8,
    image_url: 'https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=800&auto=format&fit=crop&q=60',
    is_featured: true
  },
  {
    id: 'p3',
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Titanium frame, built-in S Pen, ultimate 200MP camera, and advanced Galaxy AI features. 512GB, Dual Physical Sim.',
    category: 'Android',
    brand: 'Samsung',
    price: 1550000,
    stock: 10,
    image_url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=60',
    is_featured: true
  },
  {
    id: 'p4',
    name: 'MacBook Pro M3 Max 16"',
    description: 'Apple M3 Max Chip, 36GB Unified Memory, 1TB SSD, 16-inch Liquid Retina XDR display. High performance for creators and power users.',
    category: 'Laptops',
    brand: 'MacBook',
    price: 3450000,
    stock: 4,
    image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=60',
    is_featured: true
  },
  {
    id: 'p5',
    name: 'MacBook Air M2 13"',
    description: 'Supercharged by Apple M2. Sleek fanless design, up to 18 hours of battery life, and spectacular Liquid Retina display.',
    category: 'Laptops',
    brand: 'MacBook',
    price: 1250000,
    stock: 6,
    image_url: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&auto=format&fit=crop&q=60',
    is_featured: true
  },
  {
    id: 'p6',
    name: 'PlayStation 5 Slim Console',
    description: 'Experience lightning-fast loading with an ultra-high speed SSD, deeper immersion with support for haptic feedback, adaptive triggers, and 3D Audio.',
    category: 'Playstation',
    brand: 'Playstation',
    price: 680000,
    stock: 15,
    image_url: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&auto=format&fit=crop&q=60',
    is_featured: true
  },
  {
    id: 'p7',
    name: 'Apple AirPods Pro 2',
    description: 'Active Noise Cancellation, Adaptive Audio, and personalized Spatial Audio. Perfect premium companion for high-end audio lovers.',
    category: 'Airpods',
    brand: 'Apple',
    price: 250000,
    stock: 15,
    image_url: 'https://images.unsplash.com/photo-1588449668365-d15e397f6787?w=800&auto=format&fit=crop&q=60',
    is_featured: true
  },
  {
    id: 'p8',
    name: 'Infinix Note 40 Pro',
    description: '70W All-Round FastCharge, 3D Curved 120Hz AMOLED Display, 108MP Super-Zoom Camera. Brand New, Official Local Infinix Warranty.',
    category: 'Android',
    brand: 'Infinix',
    price: 310000,
    stock: 20,
    image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=60',
    is_featured: false
  },
  {
    id: 'p9',
    name: 'Apple Watch Series 9 GPS',
    description: 'S9 SiP chip, brightest display ever, double tap gesture, and carbon-neutral combinations. The ultimate health tracker.',
    category: 'Smart Watch',
    brand: 'Apple',
    price: 480000,
    stock: 8,
    image_url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=60',
    is_featured: true
  },
  {
    id: 'p10',
    name: 'Samsung Galaxy Watch 6',
    description: 'Advanced sleep coaching, body composition analysis, personalized heart rate zones. Clean minimal layout.',
    category: 'Smart Watch',
    brand: 'Samsung',
    price: 320000,
    stock: 12,
    image_url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=60',
    is_featured: true
  },
  {
    id: 'p11',
    name: 'HP Pavilion 15 Laptop',
    description: 'Intel Core i5 processor, 16GB RAM, 512GB SSD, Windows 11. Crisp display, reliable daily driver.',
    category: 'Laptops',
    brand: 'HP',
    price: 650000,
    stock: 14,
    image_url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=60',
    is_featured: false
  },
  {
    id: 'p12',
    name: 'Dell XPS 13 Core i7',
    description: 'Stunning InfinityEdge display, Intel Core i7, 16GB DDR5 RAM, 512GB NVMe SSD. Ultra-portable professional laptop.',
    category: 'Laptops',
    brand: 'Dell',
    price: 1450000,
    stock: 7,
    image_url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=60',
    is_featured: false
  },
  {
    id: 'p13',
    name: 'Tecno Camon 30 Pro 5G',
    description: 'MediaTek Dimensity 8200 Ultimate, 50MP Sony IMX890 OIS camera, 144Hz AMOLED screen. Highly optimized local smartphone.',
    category: 'Android',
    brand: 'Tecno',
    price: 390000,
    stock: 18,
    image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=60',
    is_featured: false
  },
  {
    id: 'p14',
    name: 'Apple 20W USB-C Charger',
    description: 'Fast, efficient charging at home, in the office, or on the go. Compatible with any USB-C enabled device.',
    category: 'Chargers',
    brand: 'Apple',
    price: 25000,
    stock: 45,
    image_url: 'https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?w=800&auto=format&fit=crop&q=60',
    is_featured: false
  },
  {
    id: 'p15',
    name: 'Apple Glass Screen Protector',
    description: 'Premium tempered glass protection for your high-end iPhone screen. Highly transparent and scratch resistant.',
    category: 'Screen Protectors',
    brand: 'Apple',
    price: 8000,
    stock: 100,
    image_url: 'https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?w=800&auto=format&fit=crop&q=60',
    is_featured: false
  }
];

// Default Seed Reviews
const DEFAULT_REVIEWS = [
  { id: 'r1', user_id: 'u-user', product_id: 'p1', rating: 5, comment: 'Phenomenal phone! Nelly Gadget Hub has the best quality. Customer service is super swift.', full_name: 'Chinedu Okafor', created_at: new Date().toISOString() },
  { id: 'r2', user_id: 'u-admin', product_id: 'p1', rating: 4, comment: 'Pristine delivery. The golden titanium look is incredible.', full_name: 'Nelly Admin', created_at: new Date().toISOString() },
  { id: 'r3', user_id: 'u-user', product_id: 'p3', rating: 5, comment: 'Galaxy AI is a game changer. Thanks NGH, fast shipping and perfect packing.', full_name: 'Tunde Adebayo', created_at: new Date().toISOString() },
  { id: 'r4', user_id: 'u-user', product_id: 'p5', rating: 5, comment: 'This Anker charger can power my MacBook and phone at the same time! Essential for Nigeria.', full_name: 'Amina Yusuf', created_at: new Date().toISOString() }
];

// Initialize mock datasets
const existingProducts = localStorage.getItem(STORAGE_KEY_PREFIX + 'products');
if (!existingProducts || JSON.parse(existingProducts).length < DEFAULT_PRODUCTS.length) {
  localStorage.setItem(STORAGE_KEY_PREFIX + 'products', JSON.stringify(DEFAULT_PRODUCTS));
}
if (!localStorage.getItem(STORAGE_KEY_PREFIX + 'reviews')) {
  localStorage.setItem(STORAGE_KEY_PREFIX + 'reviews', JSON.stringify(DEFAULT_REVIEWS));
}
if (!localStorage.getItem(STORAGE_KEY_PREFIX + 'profiles')) {
  localStorage.setItem(STORAGE_KEY_PREFIX + 'profiles', JSON.stringify([
    { id: 'u-admin', full_name: 'NGH Manager', phone: '+2348011223344', address: '12 Marina Blvd, Lagos Island, Lagos', is_admin: true },
    { id: 'u-user', full_name: 'Tobe Obi', phone: '+2348099887766', address: '45 Allen Avenue, Ikeja, Lagos', is_admin: false }
  ]));
}

// Track listeners
const authStateChangeListeners: Array<(event: string, session: any) => void> = [];

// Helper to notify auth changes
function notifyAuthChange(event: string, session: any) {
  authStateChangeListeners.forEach(listener => listener(event, session));
}

// -------------------------------------------------------------
// Unified Supabase Client Proxy (Real or High-Fidelity Simulation)
// -------------------------------------------------------------
export const supabase = {
  // Authentication services
  auth: {
    signUp: async ({ email, password, options }: any) => {
      if (isSupabaseConfigured) {
        return await realSupabase.auth.signUp({ email, password, options });
      }

      // Simulate Sign Up
      await new Promise(resolve => setTimeout(resolve, 600));
      const users = getSimulatedData<any[]>('users', []);
      const profiles = getSimulatedData<any[]>('profiles', []);

      if (users.some(u => u.email === email)) {
        return { data: { user: null }, error: { message: 'User already exists.' } };
      }

      // Automatically determine if admin by looking for 'admin' in email
      const isAdmin = email.toLowerCase().includes('admin');
      const userId = 'u-' + Math.random().toString(36).substr(2, 9);
      const newUser = { id: userId, email, password };
      users.push(newUser);
      setSimulatedData('users', users);

      const fullName = options?.data?.full_name || email.split('@')[0];
      const phone = options?.data?.phone || '';
      const address = options?.data?.address || '';

      const newProfile = {
        id: userId,
        full_name: fullName,
        phone,
        address,
        is_admin: isAdmin || options?.data?.is_admin || false,
        created_at: new Date().toISOString()
      };
      profiles.push(newProfile);
      setSimulatedData('profiles', profiles);

      const mockSession = {
        access_token: 'mock-token-' + userId,
        user: {
          id: userId,
          email,
          user_metadata: { full_name: fullName, phone, address, is_admin: newProfile.is_admin }
        }
      };

      setSimulatedData('current_session', mockSession);
      notifyAuthChange('SIGNED_IN', mockSession);

      return { data: { user: mockSession.user, session: mockSession }, error: null };
    },

    signInWithPassword: async ({ email, password }: any) => {
      if (isSupabaseConfigured) {
        return await realSupabase.auth.signInWithPassword({ email, password });
      }

      // Simulate Sign In
      await new Promise(resolve => setTimeout(resolve, 600));
      const users = getSimulatedData<any[]>('users', []);
      
      // Seed default accounts if needed
      if (users.length === 0) {
        users.push(
          { id: 'u-admin', email: 'admin@nellygadget.com', password: 'password123' },
          { id: 'u-user', email: 'customer@nellygadget.com', password: 'password123' }
        );
        setSimulatedData('users', users);
      }

      const foundUser = users.find(u => u.email === email && u.password === password);
      if (!foundUser) {
        // Fallback for demo convenience - auto-create account if matching default email styles
        if (email === 'admin@nellygadget.com' || email === 'customer@nellygadget.com') {
          const userId = email === 'admin@nellygadget.com' ? 'u-admin' : 'u-user';
          const mockSession = {
            access_token: 'mock-token-' + userId,
            user: {
              id: userId,
              email,
              user_metadata: {
                full_name: email === 'admin@nellygadget.com' ? 'NGH Manager' : 'Tobe Obi',
                phone: email === 'admin@nellygadget.com' ? '+2348011223344' : '+2348099887766',
                address: email === 'admin@nellygadget.com' ? '12 Marina Blvd, Lagos Island' : '45 Allen Avenue, Ikeja',
                is_admin: email === 'admin@nellygadget.com'
              }
            }
          };
          setSimulatedData('current_session', mockSession);
          notifyAuthChange('SIGNED_IN', mockSession);
          return { data: { user: mockSession.user, session: mockSession }, error: null };
        }
        return { data: { user: null }, error: { message: 'Invalid email or password.' } };
      }

      const profiles = getSimulatedData<any[]>('profiles', []);
      const userProfile = profiles.find(p => p.id === foundUser.id) || {
        id: foundUser.id,
        full_name: email.split('@')[0],
        phone: '',
        address: '',
        is_admin: email.includes('admin')
      };

      const mockSession = {
        access_token: 'mock-token-' + foundUser.id,
        user: {
          id: foundUser.id,
          email,
          user_metadata: {
            full_name: userProfile.full_name,
            phone: userProfile.phone,
            address: userProfile.address,
            is_admin: userProfile.is_admin
          }
        }
      };

      setSimulatedData('current_session', mockSession);
      notifyAuthChange('SIGNED_IN', mockSession);

      return { data: { user: mockSession.user, session: mockSession }, error: null };
    },

    signOut: async () => {
      if (isSupabaseConfigured) {
        return await realSupabase.auth.signOut();
      }

      setSimulatedData('current_session', null);
      notifyAuthChange('SIGNED_OUT', null);
      return { error: null };
    },

    getSession: async () => {
      if (isSupabaseConfigured) {
        return await realSupabase.auth.getSession();
      }

      const session = getSimulatedData<any>('current_session', null);
      return { data: { session }, error: null };
    },

    getUser: async () => {
      if (isSupabaseConfigured) {
        return await realSupabase.auth.getUser();
      }

      const session = getSimulatedData<any>('current_session', null);
      return { data: { user: session ? session.user : null }, error: null };
    },

    onAuthStateChange: (callback: (event: string, session: any) => void) => {
      if (isSupabaseConfigured) {
        const { data: { subscription } } = realSupabase.auth.onAuthStateChange(callback);
        return { data: { subscription } };
      }

      // Simulation auth state change listener registration
      authStateChangeListeners.push(callback);
      
      // Fire initial state
      const session = getSimulatedData<any>('current_session', null);
      setTimeout(() => {
        callback(session ? 'INITIAL_SESSION' : 'SIGNED_OUT', session);
      }, 50);

      return {
        data: {
          subscription: {
            unsubscribe: () => {
              const index = authStateChangeListeners.indexOf(callback);
              if (index > -1) authStateChangeListeners.splice(index, 1);
            }
          }
        }
      };
    }
  },

  // Database operations
  from: (table: string) => {
    // High Fidelity Chainable Database Simulator Factory
    const makeSimChain = () => {
      const products = getSimulatedData<any[]>('products', DEFAULT_PRODUCTS);
      const cartItems = getSimulatedData<any[]>('cart_items', []);
      const orders = getSimulatedData<any[]>('orders', []);
      const orderItems = getSimulatedData<any[]>('order_items', []);
      const profiles = getSimulatedData<any[]>('profiles', []);
      const reviews = getSimulatedData<any[]>('reviews', DEFAULT_REVIEWS);

      let activeSet: any[] = [];
      if (table === 'products') activeSet = [...products];
      else if (table === 'cart_items') activeSet = [...cartItems];
      else if (table === 'orders') activeSet = [...orders];
      else if (table === 'order_items') activeSet = [...orderItems];
      else if (table === 'profiles') activeSet = [...profiles];
      else if (table === 'reviews') activeSet = [...reviews];

      const chain = {
        _data: activeSet,
        _table: table,
        _filter: (item: any) => true,
        _selectFields: '*',
        _action: 'select', // 'select' | 'insert' | 'update' | 'delete'
        _payload: null as any,
        _single: false,
        _maybeSingle: false,

        select: function(fields = '*') {
          this._selectFields = fields;
          this._action = 'select';
          return this;
        },

        eq: function(field: string, value: any) {
          const prevFilter = this._filter;
          this._filter = (item: any) => prevFilter(item) && item[field] === value;
          return this;
        },

        in: function(field: string, values: any[]) {
          const prevFilter = this._filter;
          this._filter = (item: any) => prevFilter(item) && values.includes(item[field]);
          return this;
        },

        order: function(field: string, { ascending = true } = {}) {
          this._data = [...this._data].sort((a, b) => {
            if (a[field] < b[field]) return ascending ? -1 : 1;
            if (a[field] > b[field]) return ascending ? 1 : -1;
            return 0;
          });
          return this;
        },

        limit: function(num: number) {
          this._data = this._data.slice(0, num);
          return this;
        },

        single: function() {
          this._single = true;
          return this;
        },

        maybeSingle: function() {
          this._maybeSingle = true;
          return this;
        },

        insert: function(payload: any) {
          this._action = 'insert';
          this._payload = payload;
          return this;
        },

        update: function(payload: any) {
          this._action = 'update';
          this._payload = payload;
          return this;
        },

        delete: function() {
          this._action = 'delete';
          return this;
        },

        then: async function(onfulfilled: any, onrejected: any) {
          try {
            await new Promise(resolve => setTimeout(resolve, 150)); // artificial database delay

            let result: { data: any, error: any } = { data: null, error: null };

            if (this._action === 'select') {
              const filtered = this._data.filter(this._filter);
              
              if (this._table === 'cart_items') {
                const hydratedProducts = getSimulatedData<any[]>('products', DEFAULT_PRODUCTS);
                filtered.forEach(item => {
                  item.product = hydratedProducts.find(p => p.id === item.product_id);
                });
              } else if (this._table === 'reviews') {
                const hydratedProfiles = getSimulatedData<any[]>('profiles', []);
                filtered.forEach(item => {
                  const prof = hydratedProfiles.find(p => p.id === item.user_id);
                  item.profiles = prof ? { full_name: prof.full_name } : { full_name: 'Verified Customer' };
                });
              } else if (this._table === 'order_items') {
                const hydratedProducts = getSimulatedData<any[]>('products', DEFAULT_PRODUCTS);
                filtered.forEach(item => {
                  item.product = hydratedProducts.find(p => p.id === item.product_id);
                });
              }

              if (this._single || this._maybeSingle) {
                result = { data: filtered[0] || null, error: null };
              } else {
                result = { data: filtered, error: null };
              }
            } else if (this._action === 'insert') {
              const payloads = Array.isArray(this._payload) ? this._payload : [this._payload];
              const newRecords: any[] = [];

              const currentProducts = getSimulatedData<any[]>('products', DEFAULT_PRODUCTS);
              const currentCart = getSimulatedData<any[]>('cart_items', []);
              const currentOrders = getSimulatedData<any[]>('orders', []);
              const currentOrderItems = getSimulatedData<any[]>('order_items', []);
              const currentProfiles = getSimulatedData<any[]>('profiles', []);
              const currentReviews = getSimulatedData<any[]>('reviews', DEFAULT_REVIEWS);

              for (const item of payloads) {
                const newId = 'sim-' + Math.random().toString(36).substr(2, 9);
                const newRecord = {
                  id: newId,
                  created_at: new Date().toISOString(),
                  ...item
                };

                if (this._table === 'products') {
                  currentProducts.push(newRecord);
                  setSimulatedData('products', currentProducts);
                } else if (this._table === 'cart_items') {
                  const existingIdx = currentCart.findIndex(c => c.user_id === item.user_id && c.product_id === item.product_id);
                  if (existingIdx > -1) {
                    currentCart[existingIdx].quantity += item.quantity || 1;
                    newRecord.id = currentCart[existingIdx].id;
                    newRecord.quantity = currentCart[existingIdx].quantity;
                  } else {
                    currentCart.push(newRecord);
                  }
                  setSimulatedData('cart_items', currentCart);
                } else if (this._table === 'orders') {
                  currentOrders.push(newRecord);
                  setSimulatedData('orders', currentOrders);
                } else if (this._table === 'order_items') {
                  currentOrderItems.push(newRecord);
                  setSimulatedData('order_items', currentOrderItems);
                } else if (this._table === 'profiles') {
                  currentProfiles.push(newRecord);
                  setSimulatedData('profiles', currentProfiles);
                } else if (this._table === 'reviews') {
                  currentReviews.push(newRecord);
                  setSimulatedData('reviews', currentReviews);
                }
                newRecords.push(newRecord);
              }

              const responseData = Array.isArray(this._payload) ? newRecords : newRecords[0];
              result = { data: responseData, error: null };
            } else if (this._action === 'update') {
              const currentProducts = getSimulatedData<any[]>('products', DEFAULT_PRODUCTS);
              const currentCart = getSimulatedData<any[]>('cart_items', []);
              const currentOrders = getSimulatedData<any[]>('orders', []);
              const currentProfiles = getSimulatedData<any[]>('profiles', []);
              const currentReviews = getSimulatedData<any[]>('reviews', DEFAULT_REVIEWS);

              let targetSet: any[] = [];
              let key = '';

              if (this._table === 'products') { targetSet = currentProducts; key = 'products'; }
              else if (this._table === 'cart_items') { targetSet = currentCart; key = 'cart_items'; }
              else if (this._table === 'orders') { targetSet = currentOrders; key = 'orders'; }
              else if (this._table === 'profiles') { targetSet = currentProfiles; key = 'profiles'; }
              else if (this._table === 'reviews') { targetSet = currentReviews; key = 'reviews'; }

              const updatedRecords: any[] = [];
              targetSet.forEach((item, idx) => {
                if (this._filter(item)) {
                  const updated = { ...item, ...this._payload };
                  targetSet[idx] = updated;
                  updatedRecords.push(updated);

                  if (this._table === 'orders' && (this._payload.status === 'paid' || this._payload.status === 'shipped')) {
                    const items = getSimulatedData<any[]>('order_items', []).filter(oi => oi.order_id === item.id);
                    const prods = getSimulatedData<any[]>('products', DEFAULT_PRODUCTS);
                    items.forEach(it => {
                      const pIdx = prods.findIndex(p => p.id === it.product_id);
                      if (pIdx > -1) {
                        prods[pIdx].stock = Math.max(0, prods[pIdx].stock - it.quantity);
                      }
                    });
                    setSimulatedData('products', prods);
                  }
                }
              });

              if (key) {
                setSimulatedData(key, targetSet);
              }

              // Dispatch updates to custom events
              window.dispatchEvent(new CustomEvent('supabase_sim_update', { detail: { table: this._table } }));

              const responseData = (this._single || this._maybeSingle) ? (updatedRecords[0] || null) : updatedRecords;
              result = { data: responseData, error: null };
            } else if (this._action === 'delete') {
              const currentProducts = getSimulatedData<any[]>('products', DEFAULT_PRODUCTS);
              const currentCart = getSimulatedData<any[]>('cart_items', []);
              const currentOrders = getSimulatedData<any[]>('orders', []);
              const currentProfiles = getSimulatedData<any[]>('profiles', []);
              const currentReviews = getSimulatedData<any[]>('reviews', DEFAULT_REVIEWS);

              let targetSet: any[] = [];
              let key = '';

              if (this._table === 'products') { targetSet = currentProducts; key = 'products'; }
              else if (this._table === 'cart_items') { targetSet = currentCart; key = 'cart_items'; }
              else if (this._table === 'orders') { targetSet = currentOrders; key = 'orders'; }
              else if (this._table === 'profiles') { targetSet = currentProfiles; key = 'profiles'; }
              else if (this._table === 'reviews') { targetSet = currentReviews; key = 'reviews'; }

              const remaining = targetSet.filter(item => !this._filter(item));
              const deleted = targetSet.filter(item => this._filter(item));

              if (key) {
                setSimulatedData(key, remaining);
              }

              // Dispatch updates to custom events
              window.dispatchEvent(new CustomEvent('supabase_sim_update', { detail: { table: this._table } }));

              const responseData = (this._single || this._maybeSingle) ? (deleted[0] || null) : deleted;
              result = { data: responseData, error: null };
            }

            return onfulfilled(result);
          } catch (err: any) {
            if (onrejected) return onrejected(err);
            throw err;
          }
        }
      };
      return chain;
    };

    if (isSupabaseConfigured) {
      try {
        const realQuery = realSupabase.from(table);
        const simChain = makeSimChain() as any;

        const createWrapper = (currentRealQuery: any, currentSimChain: any): any => {
          return {
            select: function(fields = '*') {
              return createWrapper(currentRealQuery.select(fields), currentSimChain.select(fields));
            },
            eq: function(field: string, value: any) {
              return createWrapper(currentRealQuery.eq(field, value), currentSimChain.eq(field, value));
            },
            in: function(field: string, values: any[]) {
              return createWrapper(currentRealQuery.in(field, values), currentSimChain.in(field, values));
            },
            order: function(field: string, options: any) {
              return createWrapper(currentRealQuery.order(field, options), currentSimChain.order(field, options));
            },
            limit: function(num: number) {
              return createWrapper(currentRealQuery.limit(num), currentSimChain.limit(num));
            },
            single: function() {
              return createWrapper(currentRealQuery.single(), currentSimChain.single());
            },
            maybeSingle: function() {
              const nextReal = typeof currentRealQuery.maybeSingle === 'function'
                ? currentRealQuery.maybeSingle()
                : currentRealQuery.limit(1);
              return createWrapper(nextReal, currentSimChain.maybeSingle());
            },
            insert: function(payload: any) {
              return createWrapper(currentRealQuery.insert(payload), currentSimChain.insert(payload));
            },
            update: function(payload: any) {
              return createWrapper(currentRealQuery.update(payload), currentSimChain.update(payload));
            },
            delete: function() {
              return createWrapper(currentRealQuery.delete(), currentSimChain.delete());
            },
            then: async function(onfulfilled: any, onrejected: any) {
              try {
                const result = await currentRealQuery;
                if (result && result.error) {
                  console.warn(`Real Supabase query on table "${table}" failed with error. Falling back to high-fidelity simulation. Error:`, result.error);
                  const simResult = await currentSimChain;
                  return onfulfilled(simResult);
                }
                return onfulfilled(result);
              } catch (err) {
                console.warn(`Real Supabase query on table "${table}" threw exception. Falling back to high-fidelity simulation. Exception:`, err);
                const simResult = await currentSimChain;
                return onfulfilled(simResult);
              }
            }
          };
        };

        return createWrapper(realQuery, simChain);
      } catch (err) {
        console.warn(`Failed to build real Supabase chain for table "${table}". Falling back completely to simulator.`, err);
        return makeSimChain() as any;
      }
    }

    return makeSimChain() as any;
  },

  // Storage operations
  storage: {
    from: (bucket: string) => {
      if (isSupabaseConfigured) {
        return realSupabase.storage.from(bucket);
      }

      return {
        upload: async (path: string, file: File) => {
          await new Promise(resolve => setTimeout(resolve, 800));
          const url = URL.createObjectURL(file);
          // Return a simulation image URL or object URL
          return { data: { path, key: path, publicUrl: url }, error: null };
        },
        getPublicUrl: (path: string) => {
          // If it starts with http, return it directly, otherwise return a simulation image from unsplash
          if (path.startsWith('http')) return { data: { publicUrl: path } };
          const defaultImgs: Record<string, string> = {
            'iphone': 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=60',
            'android': 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=60',
            'accessories': 'https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?w=800&auto=format&fit=crop&q=60'
          };
          const matches = Object.keys(defaultImgs).find(k => path.toLowerCase().includes(k));
          const publicUrl = matches ? defaultImgs[matches] : 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=60';
          return { data: { publicUrl } };
        }
      };
    }
  }
};

// -------------------------------------------------------------
// Helper Functions for E-Commerce Operations
// -------------------------------------------------------------

// 1. WhatsApp Link Generator Function
export function getWhatsAppProductLink(productName: string, price: number): string {
  const message = `Hi NGH, I want to order ${productName} - ₦${price.toLocaleString()}`;
  return `https://wa.me/${adminWhatsAppNum}?text=${encodeURIComponent(message)}`;
}

export function getWhatsAppCartLink(cartItems: any[], totalAmount: number, address: string, phone: string): string {
  let message = `*NEW ORDER - Nelly Gadget Hub (NGH)*\n\n`;
  message += `*Items Ordered:*\n`;
  cartItems.forEach((item, index) => {
    const prodName = item.product?.name || 'Unknown Gadget';
    const prodPrice = item.product?.price || 0;
    message += `${index + 1}. ${prodName} (Qty: ${item.quantity}) - ₦${(prodPrice * item.quantity).toLocaleString()}\n`;
  });
  message += `\n*Total:* ₦${totalAmount.toLocaleString()}\n\n`;
  message += `*Delivery Address:* ${address}\n`;
  message += `*Phone:* ${phone}\n\n`;
  message += `Please confirm availability and bank details. Thank you!`;
  return `https://wa.me/${adminWhatsAppNum}?text=${encodeURIComponent(message)}`;
}

// 2. Paystack Public Key
