import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight, MessageSquare, AlertCircle, ShoppingBag } from 'lucide-react';
import { CartItem } from '../types';

interface CartProps {
  cartItems: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQuantity: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  user: any;
}

export default function Cart({ cartItems, onUpdateQuantity, onRemoveItem, user }: CartProps) {
  const navigate = useNavigate();

  // Calculations
  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.product?.price || 0;
    return sum + (price * item.quantity);
  }, 0);

  const shippingFee = subtotal > 0 ? 5000 : 0; // Flat ₦5,000 courier rate
  const grandTotal = subtotal + shippingFee;

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-6">
        <div className="h-16 w-16 bg-charcoal-800 border border-charcoal-700 text-gold-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
          <ShoppingBag size={28} />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold font-display text-white">Your Cart is Empty</h2>
          <p className="text-sm text-charcoal-400 max-w-sm mx-auto">
            Browse through Nelly Gadget Hub's online outlets to find your dream iPhone, Android, or accessories.
          </p>
        </div>
        <Link
          to="/shop"
          className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-bold px-6 py-3.5 rounded-xl text-xs transition-colors inline-block"
        >
          &larr; Start Shopping Outlets
        </Link>
      </div>
    );
  }

  // Handle Checkout actions
  const handleCheckout = (method: 'paystack' | 'whatsapp') => {
    if (!user) {
      navigate(`/login?redirect=cart`);
      return;
    }
    navigate(`/checkout?method=${method}`);
  };

  return (
    <div id="cart-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Title */}
      <div className="border-b border-charcoal-800 pb-5">
        <h1 className="text-3xl font-display font-extrabold text-white">Shopping Cart</h1>
        <p className="text-sm text-charcoal-400 mt-1">Review selected gadgets before payment confirmation.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left column: Cart Items list */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-charcoal-800/20 border border-charcoal-800 rounded-2xl overflow-hidden">
            {/* Header row desktop */}
            <div className="hidden sm:grid grid-cols-12 gap-4 px-6 py-4 bg-charcoal-800 border-b border-charcoal-700 text-xs font-bold text-charcoal-400 uppercase tracking-wider">
              <span className="col-span-6">Gadget Details</span>
              <span className="col-span-2 text-center">Unit Price</span>
              <span className="col-span-2 text-center">Quantity</span>
              <span className="col-span-2 text-right">Subtotal</span>
            </div>

            {/* Items */}
            <div className="divide-y divide-charcoal-800">
              {cartItems.map((item) => {
                const prod = item.product;
                if (!prod) return null;
                const isLimitReached = item.quantity >= prod.stock;

                return (
                  <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 gap-4 px-6 py-6 items-center">
                    {/* Item title & thumbnail */}
                    <div className="col-span-12 sm:col-span-6 flex gap-4">
                      <div className="h-20 w-20 bg-charcoal-900 border border-charcoal-700 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                        <img
                          src={prod.image_url}
                          alt={prod.name}
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-gold-500 uppercase tracking-wider leading-none">
                          {prod.brand}
                        </p>
                        <Link to={`/product/${prod.id}`} className="font-display font-bold text-white text-sm hover:text-gold-400 transition-colors">
                          {prod.name}
                        </Link>
                        <p className="text-xs text-charcoal-400">{prod.category}</p>
                        
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="flex items-center gap-1 text-red-400 hover:text-red-300 text-xs font-semibold pt-1 transition-colors cursor-pointer"
                        >
                          <Trash2 size={12} />
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* Unit Price (Mobile labeled) */}
                    <div className="col-span-12 sm:col-span-2 text-left sm:text-center flex sm:block justify-between items-center text-xs">
                      <span className="sm:hidden text-charcoal-500 font-bold">Unit Price:</span>
                      <span className="text-white font-medium font-mono">₦{prod.price.toLocaleString()}</span>
                    </div>

                    {/* Quantity controls (Mobile labeled) */}
                    <div className="col-span-12 sm:col-span-2 flex sm:block justify-between items-center">
                      <span className="sm:hidden text-charcoal-500 font-bold text-xs">Quantity:</span>
                      <div className="flex items-center justify-center bg-charcoal-900 rounded-xl border border-charcoal-800 overflow-hidden h-9 w-28 sm:mx-auto">
                        <button
                          onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="px-3 text-charcoal-400 hover:text-white font-bold"
                        >
                          -
                        </button>
                        <span className="px-1 text-white font-bold text-xs w-6 text-center select-none font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, Math.min(prod.stock, item.quantity + 1))}
                          disabled={isLimitReached}
                          className="px-3 text-charcoal-400 hover:text-white font-bold disabled:text-charcoal-600 disabled:cursor-not-allowed"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Subtotal (Mobile labeled) */}
                    <div className="col-span-12 sm:col-span-2 text-right flex sm:block justify-between items-center text-xs">
                      <span className="sm:hidden text-charcoal-500 font-bold">Subtotal:</span>
                      <span className="text-gold-400 font-bold font-display text-sm">
                        ₦{(prod.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: Order Summary panel */}
        <div className="lg:col-span-4">
          <div className="bg-charcoal-800 border border-charcoal-800 p-6 rounded-2xl space-y-6">
            <h3 className="text-lg font-display font-bold text-white uppercase tracking-wider">
              Order Summary
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-charcoal-400">Cart Subtotal</span>
                <span className="text-white font-semibold font-mono">₦{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-charcoal-400">Logistics Shipping Fee</span>
                <span className="text-white font-semibold font-mono">₦{shippingFee.toLocaleString()}</span>
              </div>
              <div className="bg-charcoal-900 p-3 rounded-lg flex items-center gap-2 text-[11px] text-charcoal-400">
                <AlertCircle size={14} className="text-gold-500 shrink-0" />
                Flat-rate insured home delivery across Nigeria.
              </div>

              <hr className="border-charcoal-700" />

              <div className="flex justify-between items-center text-sm font-bold">
                <span className="text-white">Estimated Total</span>
                <span className="text-gold-400 font-display text-lg font-extrabold">
                  ₦{grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Checkouts Actions */}
            <div className="space-y-3">
              {/* Checkout with Paystack */}
              <button
                onClick={() => handleCheckout('paystack')}
                className="w-full bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-extrabold h-13 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 hover:shadow-lg hover:shadow-gold-500/10 cursor-pointer text-xs uppercase tracking-wider"
              >
                Checkout with Paystack
                <ArrowRight size={14} />
              </button>

              {/* Checkout via WhatsApp */}
              <button
                onClick={() => handleCheckout('whatsapp')}
                className="w-full bg-emerald-950/30 hover:bg-emerald-950/60 border border-emerald-800 hover:border-emerald-500 text-emerald-400 font-bold h-13 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer text-xs uppercase tracking-wider"
              >
                <MessageSquare size={15} />
                Checkout via WhatsApp
              </button>
            </div>

            <p className="text-[10px] text-charcoal-500 text-center leading-relaxed font-sans">
              *By choosing WhatsApp checkout, we will securely log your order as <span className="text-gold-500 font-medium">whatsapp_pending</span> before redirecting your device to chat.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
