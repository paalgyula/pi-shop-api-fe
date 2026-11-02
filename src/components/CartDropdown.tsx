import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import type { Cart as CartType } from '../types';

interface CartDropdownProps {
  cart: CartType | null | undefined;
  loading: boolean;
  isOpen: boolean;
  onClose: () => void;
  onRemoveItem: (itemId: string) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onApplyCoupon?: (code: string) => Promise<void>;
  onRemoveCoupon?: (code: string) => Promise<void>;
}

export function CartDropdown({
  cart,
  loading,
  isOpen,
  onClose,
  onRemoveItem,
  onUpdateQuantity,
  onApplyCoupon,
  onRemoveCoupon,
}: CartDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Free shipping detection and reasons
  const appliedCoupons = cart?.appliedCoupons ?? [];
  const freeShippingCoupons = appliedCoupons.filter(
    (c) => c.includesFreeShipping || (c.shippingDiscount && c.shippingDiscount.amount > 0)
  );
  const subtotalAmount = cart?.totals?.subtotal?.amount ?? 0;
  const shippingAmount = cart?.totals?.shipping?.amount ?? 0;
  const freeByThreshold = subtotalAmount >= 20000;
  const freeShippingActive = (shippingAmount === 0 && (subtotalAmount > 0 || freeShippingCoupons.length > 0)) || freeShippingCoupons.length > 0;
  const freeShippingReasons: string[] = [];
  if (freeShippingCoupons.length > 0) {
    const codes = freeShippingCoupons.map((c) => c.couponCode).join(', ');
    freeShippingReasons.push(`Free shipping coupon${freeShippingCoupons.length > 1 ? 's' : ''}: ${codes}`);
  }
  if (freeShippingActive && freeShippingCoupons.length === 0 && freeByThreshold) {
    freeShippingReasons.push('Order subtotal over 20,000');
  }

  const formatPrice = (amount: number, currencyCode: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
    }).format(amount / 100);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dropdownRef}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="fixed top-0 right-0 h-full w-96 bg-gray-900 shadow-[-10px_0_30px_rgba(0,0,0,0.5)] z-50 flex flex-col"
        >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-lg font-bold text-white">
            Shopping Cart {cart && cart.totals.itemCount > 0 && `(${cart.totals.itemCount})`}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center p-8 flex-grow">
            <div className="w-10 h-10 border-4 border-gray-700 border-t-blue-400 rounded-full animate-spin mb-3"></div>
            <p className="text-gray-400 text-sm">Loading cart...</p>
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 flex-grow">
            <svg className="w-16 h-16 text-gray-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <p className="text-gray-400 text-sm">Your cart is empty</p>
            <Link
              to="/"
              onClick={onClose}
              className="mt-4 text-blue-400 hover:text-blue-300 text-sm font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Cart Items - Scrollable */}
            <div className="flex-grow overflow-y-auto p-4 space-y-3">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 bg-gray-800 rounded-lg p-3 hover:bg-gray-700 transition-colors"
                >
                  {/* Product Image */}
                  <Link
                    to={`/product/${item.product.slug}`}
                    onClick={onClose}
                    className="flex-shrink-0"
                  >
                    {item.product.images.length > 0 ? (
                      <img
                        src={item.product.images[0].url}
                        alt={item.product.images[0].altText || item.product.name}
                        className="w-16 h-16 object-cover rounded-md cursor-pointer hover:opacity-75 transition-opacity"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-700 rounded-md flex items-center justify-center text-gray-500 text-xs">
                        No Image
                      </div>
                    )}
                  </Link>

                  {/* Product Info */}
                  <div className="flex-grow min-w-0">
                    <Link
                      to={`/product/${item.product.slug}`}
                      onClick={onClose}
                      className="block"
                    >
                      <h3 className="text-sm font-semibold text-white truncate hover:text-blue-400 transition-colors">
                        {item.product.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatPrice(item.unitPrice.amount, item.unitPrice.currencyCode)}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center gap-1 bg-gray-700 rounded border border-gray-600">
                        <button
                          onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          disabled={item.quantity <= 1}
                          className="w-7 h-7 flex items-center justify-center text-gray-300 hover:bg-gray-600 disabled:text-gray-600 disabled:hover:bg-gray-700 transition-colors text-sm font-bold"
                        >
                          −
                        </button>
                        <span className="text-sm font-medium text-white min-w-[1.5rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center text-gray-300 hover:bg-gray-600 transition-colors text-sm font-bold"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="text-xs text-gray-400 hover:text-red-400 transition-colors"
                        title="Remove item"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="flex-shrink-0 text-right">
                    <p className="text-sm font-bold text-white">
                      {formatPrice(item.totalPrice.amount, item.totalPrice.currencyCode)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Section */}
            {onApplyCoupon && (
              <div className="border-t border-gray-700 p-4 bg-gray-800">
                <h3 className="text-sm font-semibold text-white mb-3">Discount Code</h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    className="flex-1 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const input = e.target as HTMLInputElement;
                        if (input.value.trim() && onApplyCoupon) {
                          onApplyCoupon(input.value.trim());
                          input.value = '';
                        }
                      }
                    }}
                  />
                  <button
                    onClick={(e) => {
                      const input = (e.target as HTMLElement).parentElement?.querySelector('input') as HTMLInputElement;
                      if (input?.value.trim() && onApplyCoupon) {
                        onApplyCoupon(input.value.trim());
                        input.value = '';
                      }
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}

            {/* Cart Totals and Checkout */}
            <div className="border-t border-gray-700 p-4 bg-gray-800">
              <div className="space-y-2 mb-4">
                {cart.totals?.subtotal && (
                  <div className="flex justify-between text-sm text-gray-300">
                    <span>Subtotal:</span>
                    <span className="font-medium">
                      {formatPrice(cart.totals.subtotal.amount, cart.totals.subtotal.currencyCode)}
                    </span>
                  </div>
                )}
                {(cart.appliedCoupons && cart.appliedCoupons.length > 0) && (
                  <div className="space-y-2">
                    <div className="text-xs text-green-400 font-medium">Applied Discounts:</div>
                    {cart.appliedCoupons.map((coupon) => (
                      <div key={coupon.id} className="flex justify-between items-center bg-green-900/20 border border-green-700 rounded-lg p-2">
                        <div className="flex items-center gap-2">
                          <span className="text-green-400">🎫</span>
                          <span className="text-green-400 font-medium text-sm">{coupon.couponCode}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <div className="text-xs text-green-300">
                              {coupon.description || 'Discount Applied'}
                            </div>
                            {coupon.discountAmount.amount > 0 && (
                              <div className="text-xs text-green-400 font-medium">
                                -{formatPrice(coupon.discountAmount.amount, coupon.discountAmount.currencyCode)}
                              </div>
                            )}
                          </div>
                          {onRemoveCoupon && (
                            <button
                              onClick={() => onRemoveCoupon(coupon.couponCode)}
                              className="text-red-400 hover:text-red-300 text-xs px-2 py-1 border border-red-400 rounded hover:bg-red-400/10"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {cart.totals?.discount && cart.totals.discount.amount > 0 && (
                  <div className="flex justify-between text-sm text-green-400 bg-green-900/10 border border-green-700 rounded-lg p-2">
                    <span className="font-medium">Total Discount:</span>
                    <span className="font-bold">
                      -{formatPrice(cart.totals.discount.amount, cart.totals.discount.currencyCode)}
                    </span>
                  </div>
                )}
                {freeShippingActive && (
                  <div className="space-y-1 bg-emerald-900/10 border border-emerald-700 rounded-lg p-2">
                    <div className="flex items-center justify-between text-sm text-emerald-400">
                      <span className="font-medium">Free shipping active</span>
                      <span className="text-emerald-300">{shippingAmount === 0 ? '0 Ft' : ''}</span>
                    </div>
                    {freeShippingReasons.length > 0 && (
                      <ul className="list-disc list-inside text-xs text-emerald-300">
                        {freeShippingReasons.map((reason, idx) => (
                          <li key={idx}>{reason}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                {cart.totals?.tax && cart.totals.tax.amount > 0 && (
                  <div className="flex justify-between text-sm text-gray-300">
                    <span>Tax:</span>
                    <span className="font-medium">
                      {formatPrice(cart.totals.tax.amount, cart.totals.tax.currencyCode)}
                    </span>
                  </div>
                )}
                {cart.totals?.shipping && cart.totals.shipping.amount > 0 && (
                  <div className="flex justify-between text-sm text-gray-300">
                    <span>Shipping:</span>
                    <span className="font-medium">
                      {formatPrice(cart.totals.shipping.amount, cart.totals.shipping.currencyCode)}
                    </span>
                  </div>
                )}
                {cart.totals?.total && (
                  <div className="border-t border-gray-600 pt-2 mt-2">
                    <div className="flex justify-between text-base font-bold text-white">
                      <span>Total:</span>
                      <span>{formatPrice(cart.totals.total.amount, cart.totals.total.currencyCode)}</span>
                    </div>
                  </div>
                )}
              </div>
              <Link
                to="/checkout"
                onClick={onClose}
                className="block w-full py-3 px-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-500 transition-colors text-sm text-center"
              >
                Proceed to Checkout
              </Link>
              <Link
                to="/"
                onClick={onClose}
                className="block text-center mt-2 text-sm text-gray-400 hover:text-gray-200 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </>
        )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

