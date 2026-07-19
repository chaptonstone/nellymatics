import { Link } from 'react-router-dom';
import { ShoppingCart, MessageSquare, AlertCircle, ArrowUpRight } from 'lucide-react';
import { Product } from '../types';
import { getWhatsAppProductLink } from '../lib/supabase';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  key?: any;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;
  const whatsappLink = getWhatsAppProductLink(product.name, product.price);

  return (
    <div className="group bg-charcoal-800 border border-charcoal-700 hover:border-gold-500/30 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col hover:-translate-y-1 hover:shadow-xl hover:shadow-gold-500/5">
      {/* Product Image Section */}
      <div className="relative aspect-square overflow-hidden bg-charcoal-900">
        <img
          src={product.image_url || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=60'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="bg-charcoal-900/80 backdrop-blur-md text-gold-400 border border-gold-500/20 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
            {product.category}
          </span>
          {product.is_featured && (
            <span className="bg-gold-500 text-charcoal-900 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              Hot Deal
            </span>
          )}
        </div>

        {/* Stock Badge */}
        <div className="absolute bottom-3 right-3">
          {isOutOfStock ? (
            <span className="bg-red-950/80 backdrop-blur-md border border-red-900/60 text-red-400 flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold">
              <AlertCircle size={10} />
              Out of Stock
            </span>
          ) : product.stock <= 3 ? (
            <span className="bg-amber-950/80 backdrop-blur-md border border-amber-900/60 text-amber-400 px-2 py-0.5 rounded-lg text-[10px] font-semibold animate-pulse">
              Only {product.stock} Left!
            </span>
          ) : (
            <span className="bg-emerald-950/80 backdrop-blur-md border border-emerald-900/60 text-emerald-400 px-2 py-0.5 rounded-lg text-[10px] font-semibold">
              In Stock: {product.stock}
            </span>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Brand */}
        <p className="text-[11px] font-bold text-gold-500 uppercase tracking-widest mb-1">
          {product.brand}
        </p>

        {/* Title */}
        <Link to={`/product/${product.id}`} className="block group-hover:text-gold-400 transition-colors duration-200">
          <h3 className="font-display font-bold text-white text-base leading-tight line-clamp-1 flex items-center justify-between">
            {product.name}
            <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-gold-500" />
          </h3>
        </Link>

        {/* Description Snippet */}
        <p className="text-xs text-charcoal-400 mt-2 line-clamp-2 leading-relaxed flex-1">
          {product.description}
        </p>

        {/* Price Tag */}
        <div className="mt-4 pt-4 border-t border-charcoal-700/60 flex items-center justify-between">
          <div>
            <span className="text-charcoal-500 text-[10px] uppercase font-bold tracking-wider">Price</span>
            <p className="text-lg font-bold text-white font-display">
              ₦{product.price.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 pt-1">
          {/* Detailed Page Link */}
          <Link
            to={`/product/${product.id}`}
            className="flex items-center justify-center gap-1 bg-charcoal-700 hover:bg-charcoal-600 text-white font-semibold text-xs py-2.5 px-3 rounded-xl transition-colors duration-200"
          >
            Details
          </Link>

          {/* Quick Add To Cart */}
          <button
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
            className={`flex items-center justify-center gap-1 bg-gold-500 text-charcoal-900 hover:bg-gold-600 disabled:bg-charcoal-700 disabled:text-charcoal-500 font-bold text-xs py-2.5 px-3 rounded-xl transition-all duration-200 cursor-pointer ${
              isOutOfStock ? 'cursor-not-allowed' : 'hover:shadow-md hover:shadow-gold-500/10'
            }`}
          >
            <ShoppingCart size={13} />
            Add to Cart
          </button>
        </div>

        {/* Quick order on WhatsApp */}
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2.5 w-full bg-emerald-950/30 hover:bg-emerald-950/60 border border-emerald-900/60 hover:border-emerald-500/50 text-emerald-400 font-semibold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-200"
        >
          <MessageSquare size={13} />
          Order on WhatsApp
        </a>
      </div>
    </div>
  );
}
