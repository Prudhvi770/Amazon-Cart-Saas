
import { Link } from 'react-router-dom';
import { Star, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  const handleAddToCart = (e) => {
    e.preventDefault(); // prevent navigating to product page
    if (!user) return navigate('/login');
    addToCart(product.id, 1);
  };

  return (
    <Link to={`/product/${product.id}`}
          className="card hover:shadow-md transition-shadow duration-200 flex flex-col group">

      {/* Product image */}
      <div className="relative overflow-hidden rounded mb-3 bg-gray-50 h-48 flex items-center justify-center">
        <img
          src={product.images?.[0] || 'https://via.placeholder.com/300x300?text=No+Image'}
          alt={product.title}
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200"
        />
        {discount && (
          <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
            -{discount}%
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="text-red-600 font-semibold">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1 leading-snug">
          {product.title}
        </h3>

        {/* Star rating */}
        <div className="flex items-center gap-1 mb-1">
          <div className="flex text-amazon-orange">
            {[1,2,3,4,5].map(s => (
              <Star key={s} size={12}
                    fill={s <= Math.round(product.rating) ? 'currentColor' : 'none'}
                    strokeWidth={1} />
            ))}
          </div>
          <span className="text-xs text-amazon-blue">({product.reviewCount?.toLocaleString()})</span>
        </div>

        {/* Price */}
        <div className="mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gray-900">
              ${parseFloat(product.price).toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-gray-500 line-through">
                ${parseFloat(product.originalPrice).toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="btn-primary w-full mt-2 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart size={14} />
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </Link>
  );
}