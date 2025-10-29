import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApolloClient } from '@apollo/client/react';
import { PiShopClient } from '../client/PiShopClient';
import type { Order } from '../types';

export function OrderConfirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const apolloClient = useApolloClient();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showConfetti, setShowConfetti] = useState(true);

  const client = useMemo(() => {
    const instance = new PiShopClient({ apiUrl: '' });
    (instance as unknown as { client: typeof apolloClient }).client = apolloClient;
    return instance;
  }, [apolloClient]);

  useEffect(() => {
    if (!orderId) return;

    setLoading(true);
    client.getOrder(orderId)
      .then(setOrder)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [orderId, client]);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center text-gray-400">Loading order details...</div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-950 py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-red-900/20 border border-red-500 rounded-lg p-8 text-center">
            <h2 className="text-2xl font-bold text-red-400 mb-4">Order Not Found</h2>
            <p className="text-gray-300 mb-6">
              We couldn't find the order you're looking for.
            </p>
            <Link
              to="/"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Return to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Success Banner */}
        <div className="bg-green-900/20 border border-green-500 rounded-lg p-8 mb-8 text-center relative overflow-hidden">
          {showConfetti && (
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(50)].map((_, i) => (
                <div
                  key={i}
                  className="absolute animate-ping"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 0.5}s`,
                  }}
                >
                  🎉
                </div>
              ))}
            </div>
          )}
          <div className="relative z-10">
            <div className="text-6xl mb-4">✓</div>
            <h1 className="text-3xl font-bold text-white mb-2">Order Confirmed!</h1>
            <p className="text-gray-300 mb-4">
              Thank you for your order. We've sent a confirmation email to{' '}
              <span className="font-semibold">{order.customerEmail}</span>
            </p>
            <div className="inline-block bg-gray-800 px-6 py-2 rounded-lg">
              <span className="text-gray-400 text-sm">Order Number: </span>
              <span className="text-white font-mono font-bold">{order.orderNumber}</span>
            </div>
          </div>
        </div>

        {/* Order Details */}
        <div className="space-y-6">
          {/* Shipping Information */}
          {order.shipping && (
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
              <h2 className="text-xl font-bold text-white mb-4">Shipping Information</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 mb-2">Delivery Address</h3>
                  <div className="text-gray-300 space-y-1">
                    <p>
                      {order.shipping.address.firstName} {order.shipping.address.lastName}
                    </p>
                    <p>{order.shipping.address.address1}</p>
                    {order.shipping.address.address2 && <p>{order.shipping.address.address2}</p>}
                    <p>
                      {order.shipping.address.city}, {order.shipping.address.province}{' '}
                      {order.shipping.address.zip}
                    </p>
                    <p>{order.shipping.address.country}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 mb-2">Shipping Method</h3>
                  <div className="text-gray-300">
                    <p className="font-medium">{order.shipping.method.name}</p>
                    {order.shipping.method.estimatedDays && (
                      <p className="text-sm text-gray-400">
                        Estimated delivery: {order.shipping.method.estimatedDays} business days
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Order Items */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-xl font-bold text-white mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center space-x-4 pb-4 border-b border-gray-800 last:border-0">
                  {item.product.images[0] && (
                    <img
                      src={item.product.images[0].url}
                      alt={item.product.images[0].altText || item.product.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  )}
                  <div className="flex-1">
                    <h3 className="text-white font-semibold">{item.product.name}</h3>
                    <p className="text-gray-400 text-sm">Quantity: {item.quantity}</p>
                    <p className="text-gray-400 text-sm">
                      ${item.unitPrice.amount.toFixed(2)} each
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold">
                      ${item.totalPrice.amount.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-xl font-bold text-white mb-4">Order Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal</span>
                <span>${order.totals.subtotal.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Shipping</span>
                <span>${order.totals.shipping.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Tax</span>
                <span>${order.totals.tax.amount.toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-800 pt-3 mt-3">
                <div className="flex justify-between text-white text-xl font-bold">
                  <span>Total</span>
                  <span>${order.totals.total.amount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/"
              className="flex-1 bg-blue-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Continue Shopping
            </Link>
            <button
              onClick={() => window.print()}
              className="flex-1 bg-gray-800 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors border border-gray-700"
            >
              Print Order
            </button>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-8 text-center text-gray-400 text-sm">
          <p>
            Need help? Contact us at{' '}
            <a href="mailto:support@pishop.com" className="text-blue-400 hover:underline">
              support@pishop.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

