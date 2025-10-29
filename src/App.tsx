import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client/react';
import { apolloClient } from './apollo-client';
import { ProductList } from './components/ProductList';
import { ProductDetail } from './components/ProductDetail';
import { CartDropdown } from './components/CartDropdown';
import { Checkout } from './components/Checkout';
import { OrderConfirmation } from './components/OrderConfirmation';
import { useCartStore } from './store/cartStore';

function CartBadge({ itemCount }: { itemCount: number }) {
  if (itemCount === 0) return null;
  
  return (
    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
      {itemCount}
    </span>
  );
}

function ShopContent() {
  const cart = useCartStore((state) => state.cart);
  const cartLoading = useCartStore((state) => state.cartLoading);
  const isOpen = useCartStore((state) => state.isOpen);
  const toggleCart = useCartStore((state) => state.toggleCart);
  const setOpen = useCartStore((state) => state.setOpen);
  const addToCart = useCartStore((state) => state.addToCart);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const updateCartItem = useCartStore((state) => state.updateCartItem);
  const loadCart = useCartStore((state) => state.loadCart);
  const applyCoupon = useCartStore((state) => state.applyCoupon);
  const removeCoupon = useCartStore((state) => state.removeCoupon);
  const cartId = useCartStore((state) => state.cartId);

  useEffect(() => {
    if (cartId) {
      loadCart();
    }
  }, [cartId, loadCart]);

  const handleAddToCart = async (productId: string) => {
    try {
      await addToCart(productId, 1);
      setOpen(true);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Failed to add to cart. Please try again.');
    }
  };

  const handleRemoveFromCart = async (itemId: string) => {
    try {
      await removeFromCart(itemId);
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      alert('Failed to remove from cart. Please try again.');
    }
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    try {
      await updateCartItem(itemId, quantity);
    } catch (error) {
      console.error('Failed to update quantity:', error);
      alert('Failed to update quantity. Please try again.');
    }
  };

  const handleApplyCoupon = async (code: string) => {
    try {
      await applyCoupon(code);
    } catch (error) {
      console.error('Failed to apply coupon:', error);
      alert('Failed to apply coupon. Please check the code and try again.');
    }
  };

  const handleRemoveCoupon = async (code: string) => {
    try {
      await removeCoupon(code);
    } catch (error) {
      console.error('Failed to remove coupon:', error);
      alert('Failed to remove coupon. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link 
              to="/" 
              className="text-2xl font-bold text-white hover:text-gray-300 transition-colors"
              onClick={() => setOpen(false)}
            >
              PiShop
            </Link>
            <button
              onClick={toggleCart}
              className="relative p-2 text-gray-300 hover:text-white transition-colors"
            >
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <CartBadge itemCount={cart?.totals.itemCount || 0} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        <Routes>
          <Route path="/" element={<ProductList onAddToCart={handleAddToCart} />} />
          <Route path="/product/:slug" element={<ProductDetail onAddToCart={handleAddToCart} />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
        </Routes>
      </main>

      {/* Cart Drawer */}
      <CartDropdown
        cart={cart}
        loading={cartLoading}
        isOpen={isOpen}
        onClose={() => setOpen(false)}
        onRemoveItem={handleRemoveFromCart}
        onUpdateQuantity={handleUpdateQuantity}
        onApplyCoupon={handleApplyCoupon}
        onRemoveCoupon={handleRemoveCoupon}
      />
    </div>
  );
}

function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <BrowserRouter>
        <ShopContent />
      </BrowserRouter>
    </ApolloProvider>
  );
}

export default App;
