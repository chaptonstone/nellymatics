import { useState, useEffect, FormEvent } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, MessageSquare, Star, ArrowLeft, Send, CheckCircle, Package, User } from 'lucide-react';
import { supabase, getWhatsAppProductLink, adminWhatsAppNum } from '../lib/supabase';
import { Product, Review } from '../types';

interface ProductDetailProps {
  onAddToCart: (product: Product, quantity: number) => void;
  user: any;
}

export default function ProductDetail({ onAddToCart, user }: ProductDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  // Form state
  const [quantity, setQuantity] = useState(1);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Fetch product detail and reviews
  useEffect(() => {
    async function loadProductDetail() {
      if (!id) return;
      try {
        setLoading(true);
        // Fetch product
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (error) throw error;
        setProduct(data);

        if (data) {
          // Fetch reviews
          setReviewsLoading(true);
          const { data: revData, error: revError } = await supabase
            .from('reviews')
            .select('*, profiles:user_id(full_name)')
            .eq('product_id', id)
            .order('created_at', { ascending: false });

          if (revError) throw revError;
          setReviews(revData || []);
        }
      } catch (err) {
        console.error('Error fetching product detail:', err);
      } finally {
        setLoading(false);
        setReviewsLoading(false);
      }
    }

    loadProductDetail();

    // Listen to local sandbox database modifications dynamically
    const handleSync = () => loadProductDetail();
    window.addEventListener('supabase_sim_update', handleSync);
    return () => window.removeEventListener('supabase_sim_update', handleSync);
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="inline-block animate-spin h-8 w-8 border-4 border-gold-500 border-t-transparent rounded-full mb-3"></div>
        <p className="text-charcoal-400">Loading gadget details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold font-display text-white">Gadget Not Found</h2>
        <p className="text-charcoal-400 text-sm max-w-sm mx-auto">
          The requested product may have been removed or does not exist in the catalog.
        </p>
        <Link
          to="/shop"
          className="bg-gold-500 text-charcoal-900 font-bold px-5 py-2.5 rounded-xl text-xs transition-colors inline-block"
        >
          &larr; Back to Shop Outlets
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;
  const whatsappLink = getWhatsAppProductLink(product.name, product.price);
  
  // Calculate average rating
  const avgRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) 
    : null;

  // Submit Review Handler
  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setReviewError('You must be signed in to leave a review.');
      return;
    }

    // Check if user already reviewed this product to avoid unique constraint error
    const alreadyReviewed = reviews.some(r => r.user_id === user.id);
    if (alreadyReviewed) {
      setReviewError('You have already submitted a review for this gadget.');
      return;
    }

    try {
      setSubmittingReview(true);
      setReviewError(null);

      const { data, error } = await supabase
        .from('reviews')
        .insert({
          user_id: user.id,
          product_id: product.id,
          rating: newRating,
          comment: newComment
        });

      if (error) throw error;

      setReviewSuccess(true);
      setNewComment('');
      setNewRating(5);
      
      // Auto dismiss success
      setTimeout(() => setReviewSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error submitting review:', err);
      setReviewError(err.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div id="product-detail-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Back Button */}
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-charcoal-300 hover:text-gold-400 font-semibold text-sm transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Outlets
      </Link>

      {/* Main Grid: Image + Buy Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Product Image Frame */}
        <div className="bg-charcoal-800 border border-charcoal-800 p-4 rounded-3xl overflow-hidden aspect-square flex items-center justify-center relative">
          <img
            src={product.image_url || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=60'}
            alt={product.name}
            className="w-full h-full object-cover rounded-2xl"
            referrerPolicy="no-referrer"
          />
          {product.is_featured && (
            <span className="absolute top-8 left-8 bg-gold-500 text-charcoal-900 font-bold px-3 py-1.5 rounded-full text-[10px] uppercase tracking-wider">
              Hot Deal
            </span>
          )}
        </div>

        {/* Product Details panel */}
        <div className="space-y-6 flex flex-col justify-center">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-gold-500 uppercase tracking-widest">{product.brand} Store</span>
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-white leading-tight">
              {product.name}
            </h1>
            
            {/* Reviews summary */}
            <div className="flex items-center gap-2 pt-1">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, idx) => (
                  <Star 
                    key={idx} 
                    size={15} 
                    className={idx < Math.round(Number(avgRating || 5)) ? "fill-amber-400" : "text-charcoal-600"} 
                  />
                ))}
              </div>
              <span className="text-xs text-charcoal-400 font-semibold">
                {avgRating ? `${avgRating} / 5.0 (${reviews.length} customer reviews)` : 'No reviews yet'}
              </span>
            </div>
          </div>

          <hr className="border-charcoal-800" />

          {/* Pricing and Stock info */}
          <div className="flex items-center justify-between bg-charcoal-800/40 border border-charcoal-800 rounded-2xl p-5">
            <div>
              <p className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Selling Price</p>
              <p className="text-2xl sm:text-3xl font-bold text-white font-display mt-0.5">
                ₦{product.price.toLocaleString()}
              </p>
            </div>

            <div>
              {isOutOfStock ? (
                <span className="bg-red-950 border border-red-900/60 text-red-400 px-3.5 py-1.5 rounded-xl text-xs font-bold">
                  Out of Stock
                </span>
              ) : product.stock <= 3 ? (
                <span className="bg-amber-950 border border-amber-900/60 text-amber-400 px-3.5 py-1.5 rounded-xl text-xs font-bold animate-pulse">
                  Only {product.stock} Units Left!
                </span>
              ) : (
                <span className="bg-emerald-950 border border-emerald-900/60 text-emerald-400 px-3.5 py-1.5 rounded-xl text-xs font-bold">
                  In Stock: {product.stock}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Device Features</h4>
            <p className="text-sm text-charcoal-300 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Category */}
          <div className="flex items-center gap-2.5 text-xs text-charcoal-400 font-semibold">
            <Package size={14} className="text-gold-500" />
            Category: <span className="text-white bg-charcoal-800 px-2.5 py-1 rounded-md">{product.category}</span>
          </div>

          <hr className="border-charcoal-800" />

          {/* Quantity and Actions Column */}
          {!isOutOfStock && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Quantity:</span>
                <div className="flex items-center bg-charcoal-800 rounded-xl overflow-hidden border border-charcoal-700 h-11">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="px-4 text-charcoal-300 hover:text-white transition-colors text-lg font-bold"
                  >
                    -
                  </button>
                  <span className="px-4 text-white font-bold text-sm w-12 text-center select-none">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    className="px-4 text-charcoal-300 hover:text-white transition-colors text-lg font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {/* Add to Cart */}
                <button
                  onClick={() => onAddToCart(product, quantity)}
                  className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-bold h-13 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 hover:shadow-lg hover:shadow-gold-500/10 cursor-pointer"
                >
                  <ShoppingCart size={18} />
                  Add to Cart
                </button>

                {/* Order on WhatsApp */}
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-950/30 hover:bg-emerald-950/60 border border-emerald-800 hover:border-emerald-500 text-emerald-400 font-bold h-13 rounded-xl flex items-center justify-center gap-2 transition-all duration-200"
                >
                  <MessageSquare size={18} />
                  Order on WhatsApp
                </a>
              </div>
            </div>
          )}

          {isOutOfStock && (
            <div className="pt-2">
              <a
                href={`https://wa.me/${adminWhatsAppNum}?text=${encodeURIComponent(`Hi NGH, is ${product.name} returning to stock soon?`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-charcoal-800 hover:bg-charcoal-700 border border-charcoal-700 hover:border-gold-500/30 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <MessageSquare size={16} />
                Inquire on Backorder Availability
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Customer Reviews Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-10 border-t border-charcoal-800">
        {/* Left column: Review Submission Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="space-y-1.5">
            <h3 className="text-xl font-display font-extrabold text-white">
              Write a Review
            </h3>
            <p className="text-xs text-charcoal-400 leading-relaxed">
              Have you bought this device from Nelly Gadget Hub? Share your feedback with other gadget lovers in Nigeria!
            </p>
          </div>

          {user ? (
            <form onSubmit={handleReviewSubmit} className="space-y-4 bg-charcoal-800/40 border border-charcoal-800 p-5 rounded-2xl">
              {reviewSuccess && (
                <div className="bg-emerald-950/40 border border-emerald-900/60 text-emerald-400 rounded-xl p-3 text-xs flex items-center gap-1.5">
                  <CheckCircle size={14} />
                  Review submitted successfully!
                </div>
              )}
              {reviewError && (
                <div className="bg-red-950/40 border border-red-900/60 text-red-400 rounded-xl p-3 text-xs">
                  {reviewError}
                </div>
              )}

              {/* Rating Star Picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Device Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="text-amber-400 focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star 
                        size={22} 
                        className={star <= newRating ? "fill-amber-400" : "text-charcoal-600"} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-charcoal-400 uppercase tracking-wider">Your Comments</label>
                <textarea
                  required
                  rows={4}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share details on condition, delivery speed, customer service experience..."
                  className="w-full bg-charcoal-900 border border-charcoal-800 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-500/50 placeholder-charcoal-500 leading-relaxed"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full bg-gold-500 hover:bg-gold-600 disabled:bg-charcoal-700 text-charcoal-900 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                {submittingReview ? 'Submitting...' : 'Submit Vetted Review'}
                <Send size={12} />
              </button>
            </form>
          ) : (
            <div className="bg-charcoal-800/30 border border-charcoal-800 rounded-2xl p-6 text-center space-y-3.5">
              <User className="mx-auto text-charcoal-500" size={32} />
              <p className="text-xs text-charcoal-400">
                You must be logged into Nelly Gadget Hub to post client reviews.
              </p>
              <Link
                to="/login"
                className="bg-charcoal-800 border border-charcoal-700 hover:border-gold-500/30 text-white font-semibold px-4.5 py-2 rounded-xl text-xs transition-all inline-block"
              >
                Sign In to Post Review
              </Link>
            </div>
          )}
        </div>

        {/* Right column: Customer Reviews List */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-display font-extrabold text-white">
            Client Testimonials ({reviews.length})
          </h3>

          {reviewsLoading ? (
            <div className="space-y-4">
              {[...Array(2)].map((_, idx) => (
                <div key={idx} className="bg-charcoal-800/40 h-28 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : reviews.length > 0 ? (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-charcoal-800/30 border border-charcoal-800 p-5 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 bg-gold-500/10 text-gold-500 rounded-full flex items-center justify-center font-bold text-xs">
                        {(rev.profiles?.full_name || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white leading-none">
                          {rev.profiles?.full_name || 'Verified Customer'}
                        </h4>
                        <span className="text-[10px] text-charcoal-500 font-mono">
                          {rev.created_at ? new Date(rev.created_at).toLocaleDateString() : 'Just now'}
                        </span>
                      </div>
                    </div>

                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, idx) => (
                        <Star 
                          key={idx} 
                          size={12} 
                          className={idx < rev.rating ? "fill-amber-400" : "text-charcoal-700"} 
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-charcoal-300 leading-relaxed font-sans">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-charcoal-800/20 border border-charcoal-800 rounded-2xl py-12 text-center text-xs text-charcoal-500">
              Be the very first client to review this gadget item!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
