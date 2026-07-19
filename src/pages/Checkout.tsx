import { useState, useEffect, FormEvent } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { CreditCard, MessageSquare, ArrowLeft, ShieldCheck, CheckCircle, AlertCircle, ShoppingBag } from 'lucide-react';
import { supabase, getWhatsAppCartLink, paystackPublicKey } from '../lib/supabase';
import { CartItem } from '../types';

interface CheckoutProps {
  cartItems: CartItem[];
  user: any;
  onClearCart: () => void;
}

export default function Checkout({ cartItems, user, onClearCart }: CheckoutProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const checkoutMethod = (searchParams.get('method') as 'paystack' | 'whatsapp') || 'paystack';

  // Shipping Form States
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  
  // Loading & Error States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paystackLoaded, setPaystackLoaded] = useState(false);

  // Load User Profile default details if they exist
  useEffect(() => {
    async function fetchUserProfile() {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (error) throw error;
        if (data) {
          setFullName(data.full_name || '');
          setPhone(data.phone || '');
          setAddress(data.address || '');
        }
      } catch (err) {
        console.error('Error fetching user profile for checkout:', err);
      }
    }
    fetchUserProfile();
  }, [user]);

  // Load Paystack Pop Inline Script dynamically
  useEffect(() => {
    if ((window as any).PaystackPop) {
      setPaystackLoaded(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.onload = () => setPaystackLoaded(true);
    script.onerror = () => console.error('Failed to load Paystack inline payment module.');
    document.body.appendChild(script);

    return () => {
      // Cleanup script reference if needed (optional)
    };
  }, []);

  // Price calculations
  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.product?.price || 0;
    return sum + (price * item.quantity);
  }, 0);
  const shippingFee = subtotal > 0 ? 5000 : 0;
  const grandTotal = subtotal + shippingFee;

  // Prevent accessing checkout with empty cart
  useEffect(() => {
    if (cartItems.length === 0 && !loading) {
      navigate('/cart');
    }
  }, [cartItems, navigate, loading]);

  // Handle order insertion in database
  const saveOrderToDatabase = async (status: 'paid' | 'whatsapp_pending', paymentMethod: 'paystack' | 'whatsapp') => {
    // 1. Insert order record
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        total_amount: grandTotal,
        status: status,
        shipping_address: address,
        phone: phone,
        payment_method: paymentMethod
      })
      .select()
      .single();

    if (orderError) throw orderError;
    const orderId = orderData.id;

    // 2. Insert order items
    const itemsPayload = cartItems.map(item => ({
      order_id: orderId,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.product?.price || 0
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(itemsPayload);

    if (itemsError) throw itemsError;

    // 3. Deduct stock levels for purchased items
    for (const item of cartItems) {
      const currentStock = item.product?.stock || 0;
      const { error: stockError } = await supabase
        .from('products')
        .update({ stock: Math.max(0, currentStock - item.quantity) })
        .eq('id', item.product_id);
      
      if (stockError) console.error('Error reducing stock for:', item.product_id, stockError);
    }

    // 4. Delete items from cart
    const { error: cartClearError } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id);

    if (cartClearError) console.error('Error clearing cart:', cartClearError);

    // 5. Update local state
    onClearCart();

    return orderId;
  };

  // Paystack checkout process
  const triggerPaystackCheckout = () => {
    if (!paystackLoaded) {
      setError('Paystack payment gateway is loading, please wait or check your internet connection.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const handler = (window as any).PaystackPop.setup({
        key: paystackPublicKey === 'pk_test_sample' ? 'pk_test_sample_key_doesnt_exist_so_simulate' : paystackPublicKey,
        email: email,
        amount: grandTotal * 100, // Paystack amount is in Kobo
        currency: 'NGN',
        ref: 'NGH-' + Math.floor(Math.random() * 1000000000 + 1),
        callback: function (response: any) {
          saveOrderToDatabase('paid', 'paystack')
            .then(() => {
              setLoading(false);
              navigate('/dashboard?order_success=true');
            })
            .catch((err: any) => {
              console.error('Error logging paid order:', err);
              setError('Payment was successful but we failed to log your order. Please contact support immediately with your transaction reference: ' + (response?.reference || ''));
              setLoading(false);
            });
        },
        onSuccess: function (response: any) {
          saveOrderToDatabase('paid', 'paystack')
            .then(() => {
              setLoading(false);
              navigate('/dashboard?order_success=true');
            })
            .catch((err: any) => {
              console.error('Error logging paid order:', err);
              setError('Payment was successful but we failed to log your order. Please contact support immediately with your transaction reference: ' + (response?.reference || ''));
              setLoading(false);
            });
        },
        onCancel: function () {
          setError('Payment process was cancelled by the user.');
          setLoading(false);
        },
        onClose: function () {
          setError('Payment process was cancelled by the user.');
          setLoading(false);
        }
      });

      // If key is dummy placeholder, simulate checkout response directly for testing
      if (paystackPublicKey === 'pk_test_sample') {
        const confirmSim = window.confirm(
          `[NGH SANDBOX SIMULATOR]\n\nYou are using a placeholder Paystack Key. Would you like to simulate a SUCCESSFUL Paystack checkout of ₦${grandTotal.toLocaleString()}?`
        );
        if (confirmSim) {
          setTimeout(async () => {
            try {
              await saveOrderToDatabase('paid', 'paystack');
              setLoading(false);
              navigate('/dashboard?order_success=true');
            } catch (err: any) {
              setError(err.message || 'Error executing checkout simulation.');
              setLoading(false);
            }
          }, 1000);
        } else {
          setError('Paystack simulation cancelled.');
          setLoading(false);
        }
      } else {
        handler.openIframe();
      }
    } catch (err: any) {
      console.error('Paystack Pop instantiation error:', err);
      setError('An error occurred during Paystack launch: ' + err.message);
      setLoading(false);
    }
  };

  // WhatsApp checkout process
  const triggerWhatsAppCheckout = async () => {
    setLoading(true);
    setError(null);

    try {
      // 1. Create order database entries
      await saveOrderToDatabase('whatsapp_pending', 'whatsapp');
      
      // 2. Generate WhatsApp wa.me text link
      const whatsappUrl = getWhatsAppCartLink(cartItems, grandTotal, address, phone);
      
      setLoading(false);
      // 3. Open WhatsApp in new tab
      window.open(whatsappUrl, '_blank');
      
      // 4. Redirect to User Dashboard to view order history
      navigate('/dashboard?order_success=whatsapp');
    } catch (err: any) {
      console.error('Error executing WhatsApp checkout:', err);
      setError(err.message || 'Failed to complete WhatsApp order log.');
      setLoading(false);
    }
  };

  // Submit Form routing depending on selected method
  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !address) {
      setError('Please fill in all shipping fields before completing checkout.');
      return;
    }
    
    if (checkoutMethod === 'paystack') {
      triggerPaystackCheckout();
    } else {
      triggerWhatsAppCheckout();
    }
  };

  return (
    <div id="checkout-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Back button */}
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-charcoal-300 hover:text-gold-400 font-semibold text-sm transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Shopping Cart
      </Link>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Form Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-1 border-b border-charcoal-800 pb-5">
            <h2 className="text-2xl font-display font-extrabold text-white">
              Shipping & Customer Details
            </h2>
            <p className="text-xs text-charcoal-400">
              Provide physical delivery coordinates inside Nigeria for shipment routing.
            </p>
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-900/60 text-red-400 rounded-xl p-4 text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleFormSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Full Name</label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Chinedu Okafor"
                  className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-3 text-xs focus:outline-none focus:border-gold-500/50"
                />
              </div>

              {/* Telephone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Phone number (NGA)</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +234 803 123 4567"
                  className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-3 text-xs focus:outline-none focus:border-gold-500/50 font-mono"
                />
              </div>
            </div>

            {/* Email (read-only / display) */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Email Address</label>
              <input
                disabled
                type="email"
                value={email}
                className="w-full bg-charcoal-800/40 border border-charcoal-800 text-charcoal-400 rounded-xl px-3 py-3 text-xs cursor-not-allowed font-mono"
              />
              <span className="text-[10px] text-charcoal-500">
                Email linked securely with your auth profile.
              </span>
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Detailed Shipping Address</label>
              <textarea
                required
                rows={4}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 45 Allen Avenue, Behind GTBank, Ikeja, Lagos State"
                className="w-full bg-charcoal-800 border border-charcoal-700 text-white rounded-xl px-3 py-3 text-xs focus:outline-none focus:border-gold-500/50 leading-relaxed"
              />
            </div>

            {/* Payment Method Selected Display Banner */}
            <div className="p-4 bg-charcoal-800/50 border border-charcoal-700 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-lg ${checkoutMethod === 'paystack' ? 'bg-gold-500/10 text-gold-500' : 'bg-emerald-500/10 text-emerald-400'}`}>
                  {checkoutMethod === 'paystack' ? <CreditCard size={18} /> : <MessageSquare size={18} />}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase">
                    {checkoutMethod === 'paystack' ? 'Paystack Online Secure payment' : 'WhatsApp Order Dispatch'}
                  </h4>
                  <p className="text-[10px] text-charcoal-400">
                    {checkoutMethod === 'paystack'
                      ? 'Process payment instantly with credit cards, bank transfers, or USSD.'
                      : 'Send complete item lists, total sum, and address directly via WhatsApp.'}
                  </p>
                </div>
              </div>
              
              <span className="text-[10px] font-bold uppercase tracking-wider bg-charcoal-900 px-2.5 py-1 rounded-full border border-charcoal-800 text-gold-400">
                Selected
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || cartItems.length === 0}
              className={`w-full h-13 rounded-xl font-extrabold flex items-center justify-center gap-2 text-xs uppercase tracking-wider transition-all cursor-pointer ${
                checkoutMethod === 'paystack'
                  ? 'bg-gold-500 hover:bg-gold-600 text-charcoal-900 hover:shadow-lg hover:shadow-gold-500/10'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white hover:shadow-lg hover:shadow-emerald-500/10'
              } disabled:bg-charcoal-800 disabled:text-charcoal-500 disabled:cursor-not-allowed`}
            >
              {loading ? (
                'Processing Order records, please wait...'
              ) : checkoutMethod === 'paystack' ? (
                <>
                  <CreditCard size={15} />
                  Pay ₦{grandTotal.toLocaleString()} with Paystack
                </>
              ) : (
                <>
                  <MessageSquare size={15} />
                  Confirm & Order via WhatsApp (₦{grandTotal.toLocaleString()})
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Order summary */}
        <div className="lg:col-span-5">
          <div className="bg-charcoal-800 border border-charcoal-800 rounded-2xl p-6 space-y-6">
            <h3 className="text-base font-display font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShoppingBag size={16} className="text-gold-500" />
              Checkout Summary
            </h3>

            {/* Item listing mini */}
            <div className="divide-y divide-charcoal-700 max-h-60 overflow-y-auto pr-2">
              {cartItems.map((item) => {
                const prod = item.product;
                if (!prod) return null;
                return (
                  <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex gap-3 items-center">
                      <div className="h-10 w-10 bg-charcoal-900 border border-charcoal-700 rounded-lg overflow-hidden shrink-0">
                        <img src={prod.image_url} alt={prod.name} className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white leading-tight line-clamp-1">{prod.name}</h4>
                        <span className="text-charcoal-400 text-[10px]">Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <span className="text-charcoal-300 font-semibold font-mono">
                      ₦{(prod.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>

            <hr className="border-charcoal-700" />

            {/* Cost summations */}
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-charcoal-400">Cart Subtotal:</span>
                <span className="text-white font-medium font-mono">₦{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-400">Insured Dispatch Shipping:</span>
                <span className="text-white font-medium font-mono">₦{shippingFee.toLocaleString()}</span>
              </div>
              
              <hr className="border-charcoal-700" />
              
              <div className="flex justify-between text-sm font-bold pt-1.5">
                <span className="text-white uppercase font-display tracking-wide">Grand Total:</span>
                <span className="text-gold-400 font-display text-lg font-extrabold font-mono">
                  ₦{grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="p-4 bg-charcoal-900 rounded-xl space-y-2.5 border border-charcoal-700/40">
              <div className="flex items-center gap-2 text-gold-400 font-semibold text-[11px] uppercase tracking-wider">
                <ShieldCheck size={14} />
                NGH Client Protection
              </div>
              <p className="text-[10px] text-charcoal-400 leading-relaxed">
                Nelly Gadget Hub maintains an airtight logistics system. All online payments processed via Paystack are held in secured merchant escrow accounts until device delivery confirmation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
