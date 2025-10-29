export interface Money {
  amount: number;
  currencyCode: string;
}

export interface Image {
  id: string;
  url: string;
  altText?: string;
  width?: number;
  height?: number;
}

export interface ProductInventory {
  trackQuantity: boolean;
  quantity?: number;
  allowBackorder: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  basePrice: Money;
  compareAtPrice?: Money;
  isActive: boolean;
  images: Image[];
  inventory?: ProductInventory;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AppliedItemDiscount {
  id: string;
  discountId: string;
  couponCode?: string;
  amount: Money;
  description: string;
  appliedAt: string;
  isActive: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  product: Product;
  variant?: ProductVariant;
  quantity: number;
  unitPrice: Money;
  totalPrice: Money;
  appliedDiscounts: AppliedItemDiscount[];
  metadata?: Record<string, unknown>;
  addedAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  slug: string;
  name: string;
  price: Money;
  compareAtPrice?: Money;
  costPrice?: Money;
  isActive: boolean;
  weight?: number;
  dimensions?: ProductDimensions;
  images: Image[];
  options: ProductOption[];
  inventory?: ProductInventory;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDimensions {
  length?: number;
  width?: number;
  height?: number;
  unit?: string;
}

export interface ProductOption {
  id: string;
  name: string;
  value: string;
}

export interface CartTotals {
  subtotal: Money;
  tax: Money;
  shipping: Money;
  discount: Money;
  total: Money;
  itemCount: number;
  weight?: number;
}

export interface AppliedCoupon {
  id: string;
  couponCode: string;
  discountId: string;
  source: 'MANUAL' | 'AUTO';
  appliedAt: string;
  appliedBy?: string;
  isActive: boolean;
  description?: string;
  discountAmount: Money;
  shippingDiscount?: Money;
  includesFreeShipping: boolean;
}

export interface BookedGiftCard {
  code: string;
  bookedAmount: Money;
  availableBalance: Money;
  freeShipping: boolean;
  bookedAt: string;
  bookingExpiresAt: string;
}

export interface CartShipping {
  method?: ShippingMethod;
  address?: Address;
  cost: Money;
  estimatedDays?: number;
  trackingNumber?: string;
}

export interface ShippingZone {
  id: string;
  name: string;
  countries: string[];
  cost: Money;
}

export interface Cart {
  id: string;
  userId?: string;
  sessionId: string;
  items: CartItem[];
  totals: CartTotals;
  appliedCoupons: AppliedCoupon[];
  bookedGiftCards: BookedGiftCard[];
  shipping?: CartShipping;
  metadata?: Record<string, unknown>;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GraphQLError {
  code: string;
  message: string;
  field?: string;
}

export interface CreateCartResponse {
  createCart: {
    success: boolean;
    cart?: Cart;
    errors?: GraphQLError[];
  };
}

export interface AddToCartResponse {
  addToCart: {
    success: boolean;
    cart?: Cart;
    item?: CartItem;
    errors?: GraphQLError[];
  };
}

export interface RemoveFromCartResponse {
  removeFromCart: {
    success: boolean;
    cart?: Cart;
    errors?: GraphQLError[];
  };
}

export interface UpdateCartItemResponse {
  updateCartItem: {
    success: boolean;
    cart?: Cart;
    item?: CartItem;
    errors?: GraphQLError[];
  };
}

export interface ApplyDiscountResponse {
  applyDiscount: {
    success: boolean;
    cart?: Cart;
    errors?: GraphQLError[];
  };
}

export interface RemoveDiscountResponse {
  removeDiscount: {
    success: boolean;
    cart?: Cart;
    errors?: GraphQLError[];
  };
}

export interface Address {
  id?: string;
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  province: string;
  country: string;
  zip: string;
  phone?: string;
}

export interface ShippingMethod {
  id: string;
  name: string;
  description?: string;
  cost: Money;
  estimatedDays?: number;
  isActive: boolean;
  zones?: ShippingZone[];
}

export interface PaymentMethod {
  id: string;
  type: string;
  name: string;
  description?: string;
  isActive: boolean;
  metadata?: Record<string, unknown>;
}

export interface CheckoutCustomer {
  id?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  isGuest: boolean;
  billingAddress?: Address;
  shippingAddress?: Address;
}

export interface CheckoutShipping {
  method: ShippingMethod;
  address: Address;
  cost: Money;
  estimatedDays?: number;
  trackingNumber?: string;
}

export interface CheckoutPayment {
  intentId: string;
  clientSecret: string;
  methods: PaymentMethod[];
  selectedMethod?: PaymentMethod;
  status: string;
}

export interface CheckoutTotals {
  subtotal: Money;
  tax: Money;
  shipping: Money;
  discount: Money;
  total: Money;
  currency: string;
}

export interface CheckoutSession {
  id: string;
  cartId: string;
  cart: Cart;
  customer?: CheckoutCustomer;
  shipping?: CheckoutShipping;
  payment?: CheckoutPayment;
  totals: CheckoutTotals;
  status: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCheckoutResponse {
  createCheckout: {
    success: boolean;
    session?: CheckoutSession;
    errors?: GraphQLError[];
  };
}

export interface UpdateCheckoutCustomerResponse {
  updateCheckoutCustomer: {
    success: boolean;
    session?: CheckoutSession;
    errors?: GraphQLError[];
  };
}

export interface UpdateCheckoutShippingResponse {
  updateCheckoutShipping: {
    success: boolean;
    session?: CheckoutSession;
    shipping?: CheckoutShipping;
    errors?: GraphQLError[];
  };
}

export interface ProcessPaymentResponse {
  processPayment: {
    success: boolean;
    session?: CheckoutSession;
    payment?: CheckoutPayment;
    errors?: GraphQLError[];
  };
}

export interface CreateOrderResponse {
  createOrder: {
    success: boolean;
    order?: Order;
    errors?: GraphQLError[];
  };
}

export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string;
  product: Product;
  variant?: ProductVariant;
  quantity: number;
  unitPrice: Money;
  totalPrice: Money;
  discounts: OrderItemDiscount[];
  appliedDiscounts: AppliedItemDiscount[];
}

export interface OrderItemDiscount {
  id: string;
  discountId: string;
  couponCode?: string;
  amount: Money;
  description: string;
  appliedAt: string;
  isActive: boolean;
}

export interface OrderTotals {
  subtotal: Money;
  tax: Money;
  shipping: Money;
  discount: Money;
  total: Money;
  currency: string;
}

export interface OrderShipping {
  method: ShippingMethod;
  address: Address;
  cost: Money;
  trackingNumber?: string;
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'IN_TRANSIT' | 'DELIVERED' | 'FAILED' | 'RETURNED';
  estimatedDelivery?: string;
}

export interface OrderPayment {
  id: string;
  method: PaymentMethod;
  status: 'PENDING' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED' | 'REQUIRES_ACTION';
  amount: Money;
  currency: string;
  transactionId?: string;
  processedAt?: string;
}

export interface OrderBilling {
  address: Address;
  taxId?: string;
  company?: string;
}

export interface OrderTracking {
  status: string;
  history: OrderStatusHistory[];
  estimatedDelivery?: string;
  trackingNumber?: string;
  trackingUrl?: string;
}

export interface OrderStatusHistory {
  status: string;
  timestamp: string;
  note?: string;
  updatedBy?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerEmail: string;
  status: string;
  items: OrderItem[];
  totals: OrderTotals;
  appliedCoupons: AppliedCoupon[];
  shipping?: OrderShipping;
  payment?: OrderPayment;
  billing?: OrderBilling;
  tracking?: OrderTracking;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

