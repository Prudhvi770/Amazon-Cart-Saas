import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Package } from 'lucide-react';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  paid: 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  shipped: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800'
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders')
      .then(({ data }) => setOrders(data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center mt-20 text-gray-500">Loading orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Package size={64} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">No orders yet</h2>
        <Link to="/" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Your Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="card">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-200 bg-gray-50 -m-4 p-4 rounded-t-md">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-gray-500">
                <div>
                  <p className="uppercase font-semibold">Order placed</p>
                  <p className="text-gray-900">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  <p className="uppercase font-semibold">Total</p>
                  <p className="text-gray-900">
                    ${parseFloat(order.totalAmount || 0).toFixed(2)}
                  </p>
                </div>

                <div>
                  <p className="uppercase font-semibold">Status</p>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${
                      STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div>
                  <p className="uppercase font-semibold">Order ID</p>
                  <p className="text-gray-900 font-mono text-xs">
                    {order.id.slice(0, 8)}...
                  </p>
                </div>
              </div>
            </div>

            <div className="text-sm text-gray-600 space-y-2">
              <p>
                <span className="font-medium text-gray-800">Shipping:</span>{' '}
                {order.shippingAddress?.city || 'N/A'}
                {order.shippingAddress?.country ? `, ${order.shippingAddress.country}` : ''}
              </p>

              {order.stripePaymentIntentId && (
                <p>
                  <span className="font-medium text-gray-800">Payment Ref:</span>{' '}
                  <span className="font-mono text-xs">{order.stripePaymentIntentId}</span>
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}