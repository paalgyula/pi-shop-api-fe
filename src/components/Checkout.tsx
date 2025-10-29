import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCheckout } from '../hooks/useCheckout';
import { useCartStore } from '../store/cartStore';
import { formatPrice } from '../utils/formatPrice';
import type { Address, ShippingMethod, PaymentMethod } from '../types';

const MOCK_SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: 'standard',
    name: 'Standard szállítás',
    description: '5-7 munkanap',
    cost: { amount: 2490, currencyCode: 'HUF' },
    estimatedDays: 7,
    isActive: true,
  },
  {
    id: 'express',
    name: 'Expressz szállítás',
    description: '2-3 munkanap',
    cost: { amount: 5990, currencyCode: 'HUF' },
    estimatedDays: 3,
    isActive: true,
  },
  {
    id: 'overnight',
    name: 'Másnapos szállítás',
    description: 'Következő munkanap',
    cost: { amount: 11990, currencyCode: 'HUF' },
    estimatedDays: 1,
    isActive: true,
  },
];

const MOCK_PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'credit-card',
    type: 'CREDIT_CARD',
    name: 'Credit Card',
    description: 'Visa, Mastercard, American Express',
    isActive: true,
  },
  {
    id: 'paypal',
    type: 'PAYPAL',
    name: 'PayPal',
    description: 'Pay with your PayPal account',
    isActive: true,
  },
  {
    id: 'cod',
    type: 'CASH_ON_DELIVERY',
    name: 'Cash on Delivery',
    description: 'Pay when you receive',
    isActive: true,
  },
];

export function Checkout() {
  const navigate = useNavigate();
  const cart = useCartStore((state) => state.cart);
  const {
    checkoutSession,
    currentStep,
    setCurrentStep,
    createCheckout,
    updateCustomer,
    updateShipping,
    processPayment,
    createOrder,
    applyCoupon,
    removeCoupon,
    loading,
  } = useCheckout();

  const [customerInfo, setCustomerInfo] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
  });

  const [shippingAddress, setShippingAddress] = useState<Partial<Address>>({
    firstName: '',
    lastName: '',
    address1: '',
    address2: '',
    city: '',
    province: '',
    country: 'US',
    zip: '',
    phone: '',
  });

  const [billingAddress] = useState<Partial<Address>>({
    firstName: '',
    lastName: '',
    address1: '',
    address2: '',
    city: '',
    province: '',
    country: 'US',
    zip: '',
    phone: '',
  });

  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [selectedShippingMethod, setSelectedShippingMethod] = useState<ShippingMethod>(MOCK_SHIPPING_METHODS[0]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>(MOCK_PAYMENT_METHODS[0]);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    if (!cart || cart.items.length === 0) {
      navigate('/');
    }
  }, [cart, navigate]);

  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart) return;

    try {
      // Create checkout session with customer info
      let session = checkoutSession;
      if (!session) {
        session = await createCheckout(cart.id, {
          ...customerInfo,
          isGuest: true,
        });
      } else {
        // Update customer information if session already exists
        await updateCustomer(session.id, {
          ...customerInfo,
          isGuest: true,
        });
      }
      setCurrentStep('shipping');
    } catch (err) {
      console.error('Failed to save customer:', err);
      alert('Failed to save customer information');
    }
  };

  const handleShippingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutSession) {
      console.error('No checkout session available');
      alert('No checkout session. Please start over.');
      return;
    }

    console.log('Updating shipping with session ID:', checkoutSession.id);
    console.log('Customer info:', customerInfo);
    console.log('Shipping address:', shippingAddress);
    console.log('Selected shipping method:', selectedShippingMethod);

    try {
      // Validate required fields
      if (!customerInfo.email) {
        throw new Error('Email is required');
      }
      if (!shippingAddress.firstName || !shippingAddress.lastName || !shippingAddress.address1 || !shippingAddress.city || !shippingAddress.province || !shippingAddress.zip) {
        throw new Error('Please fill in all required shipping address fields');
      }

      console.log('Updating customer...');
      await updateCustomer(checkoutSession.id, {
        ...customerInfo,
        isGuest: true,
        shippingAddress: shippingAddress as Address,
        billingAddress: (sameAsShipping ? shippingAddress : billingAddress) as Address,
      });
      console.log('Customer updated successfully');

      console.log('Updating shipping...');
      await updateShipping(checkoutSession.id, {
        methodId: selectedShippingMethod.id,
        address: shippingAddress as Address,
      });
      console.log('Shipping updated successfully');

      setCurrentStep('payment');
    } catch (err) {
      console.error('Failed to update shipping:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      alert(`Failed to save shipping information: ${errorMessage}`);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutSession) return;

    try {
      await processPayment(checkoutSession.id, selectedPaymentMethod.id);
      setCurrentStep('review');
    } catch (err) {
      console.error('Failed to process payment:', err);
      alert('Failed to process payment');
    }
  };

  const handlePlaceOrder = async () => {
    if (!checkoutSession) return;

    try {
      const order = await createOrder(checkoutSession.id);
      navigate(`/order-confirmation/${order.id}`);
    } catch (err) {
      console.error('Failed to create order:', err);
      alert('Failed to place order');
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setCouponError('');
    try {
      await applyCoupon(couponCode.trim());
      setCouponCode('');
    } catch (err) {
      console.error('Failed to apply coupon:', err);
      setCouponError(err instanceof Error ? err.message : 'Invalid coupon code');
    }
  };

  const handleRemoveCoupon = async (code: string) => {
    try {
      await removeCoupon(code);
    } catch (err) {
      console.error('Failed to remove coupon:', err);
      alert('Failed to remove coupon');
    }
  };

  if (!cart) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center text-gray-400">Loading...</div>
      </div>
    );
  }

  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-center space-x-4">
        {['customer', 'shipping', 'payment', 'review'].map((step, index) => (
          <div key={step} className="flex items-center">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                currentStep === step
                  ? 'border-blue-500 bg-blue-500 text-white'
                  : index < ['customer', 'shipping', 'payment', 'review'].indexOf(currentStep)
                  ? 'border-green-500 bg-green-500 text-white'
                  : 'border-gray-600 bg-gray-800 text-gray-400'
              }`}
            >
              {index + 1}
            </div>
            <span
              className={`ml-2 text-sm font-medium ${
                currentStep === step ? 'text-blue-400' : 'text-gray-500'
              }`}
            >
              {step.charAt(0).toUpperCase() + step.slice(1)}
            </span>
            {index < 3 && <div className="w-12 h-0.5 bg-gray-700 mx-4" />}
          </div>
        ))}
      </div>
    </div>
  );

  const renderCustomerForm = () => (
    <form onSubmit={handleCustomerSubmit} className="space-y-6">
      <h2 className="text-2xl font-bold text-white mb-6">Customer Information</h2>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
        <input
          type="email"
          required
          value={customerInfo.email}
          onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">First Name</label>
          <input
            type="text"
            required
            value={customerInfo.firstName}
            onChange={(e) => setCustomerInfo({ ...customerInfo, firstName: e.target.value })}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Last Name</label>
          <input
            type="text"
            required
            value={customerInfo.lastName}
            onChange={(e) => setCustomerInfo({ ...customerInfo, lastName: e.target.value })}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Phone</label>
        <input
          type="tel"
          value={customerInfo.phone}
          onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Continue to Shipping
      </button>
    </form>
  );

  const renderShippingForm = () => (
    <form onSubmit={handleShippingSubmit} className="space-y-6">
      <h2 className="text-2xl font-bold text-white mb-6">Shipping Information</h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">First Name</label>
          <input
            type="text"
            required
            value={shippingAddress.firstName}
            onChange={(e) => setShippingAddress({ ...shippingAddress, firstName: e.target.value })}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Last Name</label>
          <input
            type="text"
            required
            value={shippingAddress.lastName}
            onChange={(e) => setShippingAddress({ ...shippingAddress, lastName: e.target.value })}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Address</label>
        <input
          type="text"
          required
          value={shippingAddress.address1}
          onChange={(e) => setShippingAddress({ ...shippingAddress, address1: e.target.value })}
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Address 2 (Optional)</label>
        <input
          type="text"
          value={shippingAddress.address2}
          onChange={(e) => setShippingAddress({ ...shippingAddress, address2: e.target.value })}
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">City</label>
          <input
            type="text"
            required
            value={shippingAddress.city}
            onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">State/Province</label>
          <input
            type="text"
            required
            value={shippingAddress.province}
            onChange={(e) => setShippingAddress({ ...shippingAddress, province: e.target.value })}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Zip/Postal Code</label>
          <input
            type="text"
            required
            value={shippingAddress.zip}
            onChange={(e) => setShippingAddress({ ...shippingAddress, zip: e.target.value })}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Phone</label>
        <input
          type="tel"
          value={shippingAddress.phone}
          onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="border-t border-gray-700 pt-6">
        <h3 className="text-lg font-semibold text-white mb-4">Shipping Method</h3>
        <div className="space-y-3">
          {MOCK_SHIPPING_METHODS.map((method) => (
            <label
              key={method.id}
              className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                selectedShippingMethod.id === method.id
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-gray-700 bg-gray-800 hover:border-gray-600'
              }`}
            >
              <div className="flex items-center">
                <input
                  type="radio"
                  name="shippingMethod"
                  value={method.id}
                  checked={selectedShippingMethod.id === method.id}
                  onChange={() => setSelectedShippingMethod(method)}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium text-white">{method.name}</div>
                  <div className="text-sm text-gray-400">{method.description}</div>
                </div>
              </div>
              <div className="text-white font-semibold">
                ${method.cost.amount.toFixed(2)}
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Coupon Section */}
      <div className="border-t border-gray-700 pt-6">
        <h3 className="text-lg font-semibold text-white mb-4">Discount Code (Optional)</h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="Enter coupon code"
            className="flex-1 px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleApplyCoupon(e);
              }
            }}
          />
          <button
            type="button"
            onClick={handleApplyCoupon}
            disabled={loading || !couponCode.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Apply
          </button>
        </div>
        {couponError && (
          <p className="text-red-400 text-sm mt-2">{couponError}</p>
        )}
        {/* Applied Coupons */}
        {cart?.appliedCoupons && cart.appliedCoupons.length > 0 && (
          <div className="mt-4">
            <p className="text-green-400 text-sm mb-2">Applied coupons:</p>
            <div className="space-y-2">
              {cart.appliedCoupons.map((coupon) => (
                <div key={coupon.id} className="flex items-center justify-between bg-green-900/20 border border-green-700 rounded-lg p-3">
                  <span className="text-green-400 font-medium">{coupon.couponCode}</span>
                  <button
                    onClick={() => handleRemoveCoupon(coupon.couponCode)}
                    className="text-red-400 hover:text-red-300 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Applied Coupons */}
        {cart?.appliedCoupons && cart.appliedCoupons.length > 0 && (
          <div className="mt-4">
            <p className="text-green-400 text-sm mb-2">Applied Coupons:</p>
            <div className="space-y-2">
              {cart.appliedCoupons.map((coupon) => (
                <div key={coupon.id} className="flex items-center justify-between bg-green-900/20 border border-green-700 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-green-400">🎫</span>
                    <span className="text-green-400 font-medium">{coupon.couponCode}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-green-300">
                      {coupon.description || `-${formatPrice(coupon.discountAmount.amount, coupon.discountAmount.currencyCode)}`}
                    </span>
                    <button
                      onClick={() => handleRemoveCoupon(coupon.couponCode)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="sameAsShipping"
          checked={sameAsShipping}
          onChange={(e) => setSameAsShipping(e.target.checked)}
          className="mr-2"
        />
        <label htmlFor="sameAsShipping" className="text-sm text-gray-300">
          Billing address same as shipping
        </label>
      </div>

      {/* Cost Summary */}
      <div className="border-t border-gray-700 pt-6">
        <h3 className="text-lg font-semibold text-white mb-4">Order Summary</h3>
        <div className="bg-gray-900 rounded-lg p-4 space-y-2">
          <div className="flex justify-between text-gray-300">
            <span>Subtotal</span>
            <span>${cart.totals.subtotal.amount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-300">
            <span>Shipping</span>
            <span>${selectedShippingMethod.cost.amount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-300">
            <span>Tax</span>
            <span>${cart.totals.tax.amount.toFixed(2)}</span>
          </div>
          {cart.totals.discount.amount > 0 && (
            <div className="flex justify-between text-green-400">
              <span>Discount</span>
              <span>-${cart.totals.discount.amount.toFixed(2)}</span>
            </div>
          )}
          <div className="border-t border-gray-700 pt-2 mt-2">
            <div className="flex justify-between text-white text-lg font-bold">
              <span>Total</span>
              <span>
                ${(cart.totals.subtotal.amount + selectedShippingMethod.cost.amount + cart.totals.tax.amount - cart.totals.discount.amount).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex space-x-4">
        <button
          type="button"
          onClick={() => setCurrentStep('customer')}
          className="flex-1 bg-gray-700 text-white py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue to Payment
        </button>
      </div>
    </form>
  );

  const renderPaymentForm = () => (
    <form onSubmit={handlePaymentSubmit} className="space-y-6">
      <h2 className="text-2xl font-bold text-white mb-6">Payment Method</h2>

      <div className="space-y-3">
        {MOCK_PAYMENT_METHODS.map((method) => (
          <label
            key={method.id}
            className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-colors ${
              selectedPaymentMethod.id === method.id
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-gray-700 bg-gray-800 hover:border-gray-600'
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={method.id}
              checked={selectedPaymentMethod.id === method.id}
              onChange={() => setSelectedPaymentMethod(method)}
              className="mt-1 mr-3"
            />
            <div>
              <div className="font-medium text-white">{method.name}</div>
              <div className="text-sm text-gray-400">{method.description}</div>
            </div>
          </label>
        ))}
      </div>

      {selectedPaymentMethod.type === 'CREDIT_CARD' && (
        <div className="space-y-4 p-4 bg-gray-800 rounded-lg border border-gray-700">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Card Number</label>
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Expiry Date</label>
              <input
                type="text"
                placeholder="MM/YY"
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">CVV</label>
              <input
                type="text"
                placeholder="123"
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      )}

      <div className="flex space-x-4">
        <button
          type="button"
          onClick={() => setCurrentStep('shipping')}
          className="flex-1 bg-gray-700 text-white py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Review Order
        </button>
      </div>
    </form>
  );

  const renderReview = () => {
    // Calculate totals with proper tax and shipping
    const subtotal = cart.totals.subtotal.amount;
    const tax = cart.totals.tax.amount;
    const shipping = selectedShippingMethod.cost.amount;
    const discount = cart.totals.discount.amount;
    const total = subtotal + tax + shipping - discount;

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-white mb-6">Review Your Order</h2>

        {/* Coupon/Discount Section */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Discount Code</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Enter coupon code"
              className="flex-1 px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleApplyCoupon(e);
                }
              }}
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              disabled={loading || !couponCode.trim()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Apply
            </button>
          </div>
          {couponError && (
            <p className="text-red-400 text-sm mt-2">{couponError}</p>
          )}
          {/* Applied Coupons */}
          {cart?.appliedCoupons && cart.appliedCoupons.length > 0 && (
            <div className="mt-4">
              <p className="text-green-400 text-sm mb-2">Applied coupons:</p>
              <div className="space-y-2">
                {cart.appliedCoupons.map((coupon) => (
                  <div key={coupon.id} className="flex items-center justify-between bg-green-900/20 border border-green-700 rounded-lg p-3">
                    <span className="text-green-400 font-medium">{coupon.couponCode}</span>
                    <button
                      onClick={() => handleRemoveCoupon(coupon.couponCode)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Applied Coupons */}
          {cart?.appliedCoupons && cart.appliedCoupons.length > 0 && (
            <div className="mt-4">
              <p className="text-green-400 text-sm mb-2">Applied Coupons:</p>
              <div className="space-y-2">
                {cart.appliedCoupons.map((coupon) => (
                  <div key={coupon.id} className="flex items-center justify-between bg-green-900/20 border border-green-700 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-green-400">🎫</span>
                      <span className="text-green-400 font-medium">{coupon.couponCode}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-green-300">
                        {coupon.description || `-${formatPrice(coupon.discountAmount.amount, coupon.discountAmount.currencyCode)}`}
                      </span>
                      <button
                        onClick={() => handleRemoveCoupon(coupon.couponCode)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Customer Information</h3>
          <div className="text-gray-300 space-y-2">
            <p>{customerInfo.firstName} {customerInfo.lastName}</p>
            <p>{customerInfo.email}</p>
            {customerInfo.phone && <p>{customerInfo.phone}</p>}
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Shipping Address</h3>
          <div className="text-gray-300 space-y-1">
            <p>{shippingAddress.firstName} {shippingAddress.lastName}</p>
            <p>{shippingAddress.address1}</p>
            {shippingAddress.address2 && <p>{shippingAddress.address2}</p>}
            <p>{shippingAddress.city}, {shippingAddress.province} {shippingAddress.zip}</p>
            <p>{shippingAddress.country}</p>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Shipping Method</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">{selectedShippingMethod.name}</p>
              <p className="text-gray-400 text-sm">{selectedShippingMethod.description}</p>
            </div>
            <p className="text-white font-semibold">${selectedShippingMethod.cost.amount.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Payment Method</h3>
          <p className="text-gray-300">{selectedPaymentMethod.name}</p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Order Items</h3>
          <div className="space-y-4">
            {cart.items.map((item) => (
              <div key={item.id} className="flex items-center space-x-4">
                {item.product.images[0] && (
                  <img
                    src={item.product.images[0].url}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                )}
                <div className="flex-1">
                  <h4 className="text-white font-medium">{item.product.name}</h4>
                  <p className="text-gray-400 text-sm">Quantity: {item.quantity}</p>
                </div>
                <p className="text-white font-semibold">
                  ${item.totalPrice.amount.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Order Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-gray-300">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-300">
              <span>Shipping ({selectedShippingMethod.name})</span>
              <span>${shipping.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-300">
              <span>Tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-400">
                <span>Discount</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="border-t border-gray-700 pt-3 mt-3">
              <div className="flex justify-between text-white text-xl font-bold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-4">
          <button
            type="button"
            onClick={() => setCurrentStep('payment')}
            className="flex-1 bg-gray-700 text-white py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
          >
            Back
          </button>
          <button
            onClick={handlePlaceOrder}
            disabled={loading}
            className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Place Order
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="max-w-3xl mx-auto px-4">
        {renderStepIndicator()}
        <div className="bg-gray-900 rounded-lg p-8 border border-gray-800">
          {currentStep === 'customer' && renderCustomerForm()}
          {currentStep === 'shipping' && renderShippingForm()}
          {currentStep === 'payment' && renderPaymentForm()}
          {currentStep === 'review' && renderReview()}
        </div>
      </div>
    </div>
  );
}

