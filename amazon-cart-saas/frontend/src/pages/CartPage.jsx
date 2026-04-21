
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, subtotal, loading, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (loading) {
    return <div className="text-center mt-20 text-gray-500">Loading cart...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-6">Add items from the home page to get started.</p>
        <Link to="/" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  const safeSubtotal = parseFloat(subtotal || 0);

  const shipping = safeSubtotal > 35 ? 0 : 5.99;
  const tax = (safeSubtotal * 0.08).toFixed(2);
  const total = (safeSubtotal + shipping + parseFloat(tax)).toFixed(2);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold mb-6">Shopping Cart</h1>

      <div className="flex flex-col lg:flex-row gap-6">

        {/* Cart items */}
        <div className="flex-1 space-y-4">
          {items.map(item => {
            const price = parseFloat(item.product?.price || 0);
            const stock = item.product?.stock || 0;

            return (
              <div key={item.id} className="card flex gap-4">
                <img
                  src={item.product?.images?.[0] || 'https://via.placeholder.com/100'}
                  alt={item.product?.title}
                  className="w-24 h-24 object-contain bg-gray-50 rounded"
                />

                <div className="flex-1">
                  <Link
                    to={`/product/${item.productId}`}
                    className="font-medium text-sm hover:text-amazon-link line-clamp-2"
                  >
                    {item.product?.title || 'Product'}
                  </Link>

                  <p className="text-green-700 text-xs mt-1">In Stock</p>

                  <p className="text-lg font-bold mt-1">
                    ${price.toFixed(2)}
                  </p>

                  {/* Quantity */}
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center border border-gray-300 rounded-md">

                      <button
                        onClick={() =>
                          item.quantity > 1 &&
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        className="px-2 py-1 hover:bg-gray-100 rounded-l-md transition-colors disabled:opacity-40"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="px-3 py-1 text-sm font-medium border-x border-gray-300">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        disabled={item.quantity >= stock}
                        className="px-2 py-1 hover:bg-gray-100 rounded-r-md transition-colors disabled:opacity-40"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800 transition-colors"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-bold">
                    ${(price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="card sticky top-24">
            <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between">
                <span>Items ({items.reduce((s, i) => s + i.quantity, 0)})</span>
                <span>${safeSubtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600' : ''}>
                  {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Tax (8%)</span>
                <span>${tax}</span>
              </div>

              <div className="border-t pt-2 flex justify-between font-bold text-base">
                <span>Order Total</span>
                <span>${total}</span>
              </div>
            </div>

            {shipping > 0 && (
              <p className="text-xs text-green-700 bg-green-50 rounded p-2 mb-3">
                Add ${(35 - safeSubtotal).toFixed(2)} more for FREE shipping
              </p>
            )}

            <button
              onClick={() => navigate('/checkout')}
              className="btn-primary w-full text-center text-base py-3"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}