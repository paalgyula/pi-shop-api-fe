import { formatPrice } from '../utils/formatPrice';
import type { Cart as CartType } from '../types';

interface CartProps {
  cart: CartType | null | undefined;
  loading: boolean;
  onRemoveItem: (itemId: string) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
}

export function Cart({ cart, loading, onRemoveItem, onUpdateQuantity }: CartProps) {

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-600">Loading cart...</p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="p-8">
        <h2 className="text-2xl font-bold mb-4 text-gray-900">Shopping Cart</h2>
        <p className="text-gray-600">Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">
        Shopping Cart ({cart.totals.itemCount} items)
      </h2>
      <div className="space-y-4 mb-8">
        {cart.items.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-4"
          >
            {item.product.images.length > 0 ? (
              <img
                src={item.product.images[0].url}
                alt={item.product.images[0].altText || item.product.name}
                className="w-24 h-24 object-cover rounded-lg"
              />
            ) : (
              <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-xs">
                No Image
              </div>
            )}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.product.name}</h3>
              <p className="text-gray-600">
                {formatPrice(item.unitPrice.amount, item.unitPrice.currencyCode)}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-gray-100 rounded-lg px-3 py-2">
              <button
                onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                disabled={item.quantity <= 1}
                className="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-gray-200 rounded disabled:text-gray-400 disabled:hover:bg-transparent transition-colors"
              >
                -
              </button>
              <span className="text-lg font-medium text-gray-900 min-w-[2rem] text-center">
                {item.quantity}
              </span>
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                className="w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-gray-200 rounded transition-colors"
              >
                +
              </button>
            </div>
            <div className="text-right min-w-[100px]">
              <p className="text-xl font-bold text-gray-900">
                {formatPrice(item.totalPrice.amount, item.totalPrice.currencyCode)}
              </p>
            </div>
            <button
              onClick={() => onRemoveItem(item.id)}
              className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors text-2xl"
              title="Remove item"
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="space-y-3">
          <div className="flex justify-between text-gray-700">
            <span>Subtotal:</span>
            <span>{formatPrice(cart.totals.subtotal.amount, cart.totals.subtotal.currencyCode)}</span>
          </div>
          {cart.appliedCoupons && cart.appliedCoupons.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm text-green-600 font-medium">Applied Discounts:</div>
              {cart.appliedCoupons.map((coupon) => (
                <div key={coupon.id} className="flex justify-between items-center bg-green-50 border border-green-200 rounded-lg p-2">
                  <div className="flex items-center gap-2">
                    <span className="text-green-600">🎫</span>
                    <span className="text-green-600 font-medium">{coupon.couponCode}</span>
                  </div>
                  <span className="text-sm text-green-500">
                    {coupon.description || `-${formatPrice(coupon.discountAmount.amount, coupon.discountAmount.currencyCode)}`}
                  </span>
                </div>
              ))}
            </div>
          )}
          {cart.totals.discount.amount > 0 && (
            <div className="flex justify-between text-green-600 bg-green-50 border border-green-200 rounded-lg p-2">
              <span className="font-medium">Total Discount:</span>
              <span className="font-bold">-{formatPrice(cart.totals.discount.amount, cart.totals.discount.currencyCode)}</span>
            </div>
          )}
          {cart.totals.tax.amount > 0 && (
            <div className="flex justify-between text-gray-700">
              <span>Tax:</span>
              <span>{formatPrice(cart.totals.tax.amount, cart.totals.tax.currencyCode)}</span>
            </div>
          )}
          {cart.totals.shipping.amount > 0 && (
            <div className="flex justify-between text-gray-700">
              <span>Shipping:</span>
              <span>{formatPrice(cart.totals.shipping.amount, cart.totals.shipping.currencyCode)}</span>
            </div>
          )}
          <div className="border-t border-gray-200 pt-3 mt-3">
            <div className="flex justify-between text-xl font-bold text-gray-900">
              <span>Total:</span>
              <span>{formatPrice(cart.totals.total.amount, cart.totals.total.currencyCode)}</span>
            </div>
          </div>
        </div>
        <button className="w-full mt-6 py-3 px-6 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors">
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
