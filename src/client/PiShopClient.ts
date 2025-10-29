import { ApolloClient, InMemoryCache, HttpLink, gql } from '@apollo/client';
import { v4 as uuidv4 } from 'uuid';
import type {
  Product,
  Cart,
  CartItem,
  CreateCartResponse,
  AddToCartResponse,
  RemoveFromCartResponse,
  UpdateCartItemResponse,
  ApplyDiscountResponse,
  RemoveDiscountResponse,
  CheckoutSession,
  CreateCheckoutResponse,
  UpdateCheckoutCustomerResponse,
  UpdateCheckoutShippingResponse,
  ProcessPaymentResponse,
  CreateOrderResponse,
  Address,
  Order,
} from '../types';

/**
 * GraphQL Queries and Mutations
 */
const GET_PRODUCTS = gql`
  query GetProducts($pagination: PaginationInput, $filter: ProductFilterInput) {
    products(pagination: $pagination, filter: $filter) {
      id
      sku
      name
      slug
      description
      shortDescription
      basePrice {
        amount
        currencyCode
      }
      compareAtPrice {
        amount
        currencyCode
      }
      isActive
      images {
        id
        url
        altText
        width
        height
      }
      inventory {
        trackQuantity
        quantity
        allowBackorder
      }
      tags
      createdAt
      updatedAt
    }
  }
`;

const GET_PRODUCT = gql`
  query GetProduct($slug: String, $id: ID) {
    product(slug: $slug, id: $id) {
      id
      sku
      name
      slug
      description
      shortDescription
      basePrice {
        amount
        currencyCode
      }
      compareAtPrice {
        amount
        currencyCode
      }
      isActive
      images {
        id
        url
        altText
        width
        height
      }
      inventory {
        trackQuantity
        quantity
        allowBackorder
      }
      tags
      createdAt
      updatedAt
    }
  }
`;

const GET_CART = gql`
  query GetCart($id: ID!) {
    cart(id: $id) {
      id
      userId
      sessionId
      items {
        id
        productId
        variantId
        product {
          id
          name
          slug
          basePrice {
            amount
            currencyCode
          }
          images {
            id
            url
            altText
          }
        }
        quantity
        unitPrice {
          amount
          currencyCode
        }
        totalPrice {
          amount
          currencyCode
        }
        addedAt
        updatedAt
      }
      totals {
        subtotal {
          amount
          currencyCode
        }
        tax {
          amount
          currencyCode
        }
        shipping {
          amount
          currencyCode
        }
        discount {
          amount
          currencyCode
        }
        total {
          amount
          currencyCode
        }
        itemCount
        weight
      }
      appliedCoupons {
        id
        couponCode
        discountId
        source
        appliedAt
        appliedBy
        isActive
        description
        discountAmount {
          amount
          currencyCode
        }
        shippingDiscount {
          amount
          currencyCode
        }
        includesFreeShipping
      }
      bookedGiftCards {
        code
        bookedAmount {
          amount
          currencyCode
        }
        availableBalance {
          amount
          currencyCode
        }
        freeShipping
        bookedAt
        bookingExpiresAt
      }
      shipping {
        method {
          id
          name
          description
          cost {
            amount
            currencyCode
          }
          estimatedDays
          isActive
        }
        address {
          id
          firstName
          lastName
          company
          address1
          address2
          city
          province
          country
          zip
          phone
        }
        cost {
          amount
          currencyCode
        }
        estimatedDays
        trackingNumber
      }
      expiresAt
      createdAt
      updatedAt
    }
  }
`;

const CREATE_CART = gql`
  mutation CreateCart($input: CreateCartInput!) {
    createCart(input: $input) {
      success
      cart {
        id
        userId
        sessionId
        items {
          id
          productId
          quantity
          unitPrice {
            amount
            currencyCode
          }
          totalPrice {
            amount
            currencyCode
          }
        }
        totals {
          subtotal {
            amount
            currencyCode
          }
          total {
            amount
            currencyCode
          }
          itemCount
        }
        metadata
        expiresAt
        createdAt
        updatedAt
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const ADD_TO_CART = gql`
  mutation AddToCart($input: AddToCartInput!) {
    addToCart(input: $input) {
      success
      cart {
        id
        items {
          id
          productId
          variantId
          product {
            id
            name
            slug
            basePrice {
              amount
              currencyCode
            }
            images {
              id
              url
              altText
            }
          }
          quantity
          unitPrice {
            amount
            currencyCode
          }
          totalPrice {
            amount
            currencyCode
          }
          addedAt
          updatedAt
        }
        totals {
          subtotal {
            amount
            currencyCode
          }
          tax {
            amount
            currencyCode
          }
          shipping {
            amount
            currencyCode
          }
          discount {
            amount
            currencyCode
          }
          total {
            amount
            currencyCode
          }
          itemCount
        }
        appliedCoupons {
          id
          couponCode
          discountId
          source
          appliedAt
          appliedBy
          isActive
          description
          discountAmount {
            amount
            currencyCode
          }
          shippingDiscount {
            amount
            currencyCode
          }
          includesFreeShipping
        }
      }
      item {
        id
        productId
        variantId
        quantity
        unitPrice {
          amount
          currencyCode
        }
        totalPrice {
          amount
          currencyCode
        }
        addedAt
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const UPDATE_CART_ITEM = gql`
  mutation UpdateCartItem($input: UpdateCartItemInput!) {
    updateCartItem(input: $input) {
      success
      cart {
        id
        items {
          id
          productId
          variantId
          product {
            id
            name
            slug
            basePrice {
              amount
              currencyCode
            }
            images {
              id
              url
              altText
            }
          }
          quantity
          unitPrice {
            amount
            currencyCode
          }
          totalPrice {
            amount
            currencyCode
          }
          addedAt
          updatedAt
        }
        totals {
          subtotal {
            amount
            currencyCode
          }
          tax {
            amount
            currencyCode
          }
          shipping {
            amount
            currencyCode
          }
          discount {
            amount
            currencyCode
          }
          total {
            amount
            currencyCode
          }
          itemCount
        }
        appliedCoupons {
          id
          couponCode
          discountId
          source
          appliedAt
          appliedBy
          isActive
          description
          discountAmount {
            amount
            currencyCode
          }
          shippingDiscount {
            amount
            currencyCode
          }
          includesFreeShipping
        }
      }
      item {
        id
        productId
        quantity
        unitPrice {
          amount
          currencyCode
        }
        totalPrice {
          amount
          currencyCode
        }
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const REMOVE_FROM_CART = gql`
  mutation RemoveFromCart($input: RemoveFromCartInput!) {
    removeFromCart(input: $input) {
      success
      cart {
        id
        items {
          id
          productId
          variantId
          product {
            id
            name
            slug
            basePrice {
              amount
              currencyCode
            }
            images {
              id
              url
              altText
            }
          }
          quantity
          unitPrice {
            amount
            currencyCode
          }
          totalPrice {
            amount
            currencyCode
          }
          addedAt
          updatedAt
        }
        totals {
          subtotal {
            amount
            currencyCode
          }
          tax {
            amount
            currencyCode
          }
          shipping {
            amount
            currencyCode
          }
          discount {
            amount
            currencyCode
          }
          total {
            amount
            currencyCode
          }
          itemCount
        }
        appliedCoupons {
          id
          couponCode
          discountId
          source
          appliedAt
          appliedBy
          isActive
          description
          discountAmount {
            amount
            currencyCode
          }
          shippingDiscount {
            amount
            currencyCode
          }
          includesFreeShipping
        }
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const APPLY_COUPON = gql`
  mutation ApplyDiscount($input: ApplyDiscountInput!) {
    applyDiscount(input: $input) {
      success
      cart {
        id
        items {
          id
          productId
          variantId
          product {
            id
            name
            slug
            basePrice {
              amount
              currencyCode
            }
            images {
              id
              url
              altText
            }
          }
          quantity
          unitPrice {
            amount
            currencyCode
          }
          totalPrice {
            amount
            currencyCode
          }
          addedAt
          updatedAt
        }
        totals {
          subtotal {
            amount
            currencyCode
          }
          tax {
            amount
            currencyCode
          }
          shipping {
            amount
            currencyCode
          }
          discount {
            amount
            currencyCode
          }
          total {
            amount
            currencyCode
          }
          itemCount
        }
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const REMOVE_COUPON = gql`
  mutation RemoveDiscount($input: RemoveDiscountInput!) {
    removeDiscount(input: $input) {
      success
      cart {
        id
        items {
          id
          productId
          variantId
          product {
            id
            name
            slug
            basePrice {
              amount
              currencyCode
            }
            images {
              id
              url
              altText
            }
          }
          quantity
          unitPrice {
            amount
            currencyCode
          }
          totalPrice {
            amount
            currencyCode
          }
          addedAt
          updatedAt
        }
        totals {
          subtotal {
            amount
            currencyCode
          }
          tax {
            amount
            currencyCode
          }
          shipping {
            amount
            currencyCode
          }
          discount {
            amount
            currencyCode
          }
          total {
            amount
            currencyCode
          }
          itemCount
        }
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const CREATE_CHECKOUT = gql`
  mutation CreateCheckout($input: CreateCheckoutInput!) {
    createCheckout(input: $input) {
      success
      session {
        id
        cartId
        cart {
          id
          items {
            id
            productId
            quantity
            unitPrice {
              amount
              currencyCode
            }
            totalPrice {
              amount
              currencyCode
            }
          }
          totals {
            subtotal {
              amount
              currencyCode
            }
            tax {
              amount
              currencyCode
            }
            shipping {
              amount
              currencyCode
            }
            discount {
              amount
              currencyCode
            }
            total {
              amount
              currencyCode
            }
            itemCount
          }
        }
        customer {
          email
          firstName
          lastName
          phone
          isGuest
          billingAddress {
            firstName
            lastName
            address1
            address2
            city
            province
            country
            zip
            phone
          }
          shippingAddress {
            firstName
            lastName
            address1
            address2
            city
            province
            country
            zip
            phone
          }
        }
        shipping {
          method {
            id
            name
            description
            cost {
              amount
              currencyCode
            }
            estimatedDays
          }
          address {
            firstName
            lastName
            address1
            address2
            city
            province
            country
            zip
            phone
          }
          cost {
            amount
            currencyCode
          }
        }
        payment {
          intentId
          clientSecret
          methods {
            id
            type
            name
            description
            isActive
          }
          selectedMethod {
            id
            type
            name
          }
          status
        }
        totals {
          subtotal {
            amount
            currencyCode
          }
          tax {
            amount
            currencyCode
          }
          shipping {
            amount
            currencyCode
          }
          discount {
            amount
            currencyCode
          }
          total {
            amount
            currencyCode
          }
          currency
        }
        status
        expiresAt
        createdAt
        updatedAt
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const UPDATE_CHECKOUT_CUSTOMER = gql`
  mutation UpdateCheckoutCustomer($input: UpdateCheckoutCustomerInput!) {
    updateCheckoutCustomer(input: $input) {
      success
      session {
        id
        customer {
          email
          firstName
          lastName
          phone
          isGuest
          billingAddress {
            firstName
            lastName
            address1
            address2
            city
            province
            country
            zip
            phone
          }
          shippingAddress {
            firstName
            lastName
            address1
            address2
            city
            province
            country
            zip
            phone
          }
        }
        totals {
          subtotal {
            amount
            currencyCode
          }
          tax {
            amount
            currencyCode
          }
          shipping {
            amount
            currencyCode
          }
          discount {
            amount
            currencyCode
          }
          total {
            amount
            currencyCode
          }
          currency
        }
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const UPDATE_CHECKOUT_SHIPPING = gql`
  mutation UpdateCheckoutShipping($input: UpdateCheckoutShippingInput!) {
    updateCheckoutShipping(input: $input) {
      success
      session {
        id
        shipping {
          method {
            id
            name
            cost {
              amount
              currencyCode
            }
            estimatedDays
          }
          address {
            firstName
            lastName
            address1
            address2
            city
            province
            country
            zip
            phone
          }
          cost {
            amount
            currencyCode
          }
        }
        totals {
          subtotal {
            amount
            currencyCode
          }
          tax {
            amount
            currencyCode
          }
          shipping {
            amount
            currencyCode
          }
          discount {
            amount
            currencyCode
          }
          total {
            amount
            currencyCode
          }
          currency
        }
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const PROCESS_PAYMENT = gql`
  mutation ProcessPayment($input: ProcessPaymentInput!) {
    processPayment(input: $input) {
      success
      session {
        id
        status
        payment {
          status
          intentId
          selectedMethod {
            id
            type
            name
          }
        }
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const CREATE_ORDER = gql`
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      success
      order {
        id
        orderNumber
        customerEmail
        status
        totals {
          subtotal {
            amount
            currencyCode
          }
          tax {
            amount
            currencyCode
          }
          shipping {
            amount
            currencyCode
          }
          total {
            amount
            currencyCode
          }
        }
        createdAt
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

const GET_ORDER = gql`
  query GetOrder($id: ID!) {
    order(id: $id) {
      id
      orderNumber
      customerEmail
      status
      items {
        id
        productId
        product {
          id
          name
          images {
            url
            altText
          }
        }
        quantity
        unitPrice {
          amount
          currencyCode
        }
        totalPrice {
          amount
          currencyCode
        }
      }
      totals {
        subtotal {
          amount
          currencyCode
        }
        tax {
          amount
          currencyCode
        }
        shipping {
          amount
          currencyCode
        }
        total {
          amount
          currencyCode
        }
      }
      shipping {
        method {
          name
          estimatedDays
        }
        address {
          firstName
          lastName
          address1
          address2
          city
          province
          country
          zip
        }
      }
      createdAt
    }
  }
`;

/**
 * Configuration options for PiShopClient
 */
export interface PiShopClientConfig {
  /**
   * GraphQL API endpoint URL
   */
  apiUrl: string;

  /**
   * Optional session ID. If not provided, one will be generated and stored.
   */
  sessionId?: string;

  /**
   * Optional cart ID. If not provided, one will be created when needed.
   */
  cartId?: string;

  /**
   * Optional storage adapter for persisting session and cart IDs
   * Defaults to localStorage in browser environments
   */
  storage?: Storage;
}

/**
 * Pagination input for queries
 */
export interface PaginationInput {
  page?: number;
  limit?: number;
}

/**
 * Product filter input for queries
 */
export interface ProductFilterInput {
  isActive?: boolean;
  tags?: string[];
  search?: string;
}

/**
 * Headless GraphQL client for PiShop e-commerce platform
 * 
 * @example
 * ```typescript
 * const client = new PiShopClient({
 *   apiUrl: 'https://api.pishop.com/graphql'
 * });
 * 
 * // Fetch products
 * const products = await client.getProducts();
 * 
 * // Add to cart
 * const cart = await client.addToCart(productId, 2);
 * ```
 */
export class PiShopClient {
  private client: ApolloClient;
  private _sessionId: string;
  private _cartId: string | null;
  private storage: Storage | null;

  private readonly CART_ID_KEY = 'pishop_cart_id';
  private readonly SESSION_ID_KEY = 'pishop_session_id';

  constructor(config: PiShopClientConfig) {
    // Setup storage
    this.storage = config.storage || (typeof localStorage !== 'undefined' ? localStorage : null);

    // Setup session ID
    if (config.sessionId) {
      this._sessionId = config.sessionId;
    } else if (this.storage) {
      const stored = this.storage.getItem(this.SESSION_ID_KEY);
      this._sessionId = stored || uuidv4();
      this.storage.setItem(this.SESSION_ID_KEY, this._sessionId);
    } else {
      this._sessionId = uuidv4();
    }

    // Setup cart ID
    if (config.cartId) {
      this._cartId = config.cartId;
    } else if (this.storage) {
      this._cartId = this.storage.getItem(this.CART_ID_KEY);
    } else {
      this._cartId = null;
    }

    // Create Apollo Client
    this.client = new ApolloClient({
      link: new HttpLink({ uri: config.apiUrl }),
      cache: new InMemoryCache({
        typePolicies: {
          Product: {
            fields: {
              images: {
                merge(_existing, incoming) {
                  return incoming;
                },
              },
            },
          },
          Cart: {
            fields: {
              totals: {
                merge(existing, incoming) {
                  return { ...existing, ...incoming };
                },
              },
            },
          },
          CartItem: {
            fields: {
              product: {
                merge(existing, incoming) {
                  return { ...existing, ...incoming };
                },
              },
            },
          },
        },
      }),
      defaultOptions: {
        query: {
          fetchPolicy: 'network-only',
        },
      },
    });
  }

  /**
   * Get current session ID
   */
  get sessionId(): string {
    return this._sessionId;
  }

  /**
   * Get current cart ID
   */
  get cartId(): string | null {
    return this._cartId;
  }

  /**
   * Set cart ID and optionally persist it
   */
  private setCartId(cartId: string): void {
    this._cartId = cartId;
    if (this.storage) {
      this.storage.setItem(this.CART_ID_KEY, cartId);
    }
  }

  // ==================== Product Operations ====================

  /**
   * Fetch all products with optional pagination and filtering
   * 
   * @param pagination - Pagination options
   * @param filter - Filter options
   * @returns Promise resolving to array of products
   */
  async getProducts(
    pagination?: PaginationInput,
    filter?: ProductFilterInput
  ): Promise<Product[]> {
    const { data } = await this.client.query<{ products: Product[] }>({
      query: GET_PRODUCTS,
      variables: { pagination, filter },
    });

    return data?.products || [];
  }

  /**
   * Fetch a single product by slug or ID
   * 
   * @param slugOrId - Product slug or ID
   * @returns Promise resolving to product or null
   */
  async getProduct(slugOrId: string): Promise<Product | null> {
    const isId = slugOrId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    
    const { data } = await this.client.query<{ product: Product }>({
      query: GET_PRODUCT,
      variables: isId ? { id: slugOrId } : { slug: slugOrId },
    });

    return data?.product || null;
  }

  // ==================== Cart Operations ====================

  /**
   * Fetch cart by ID
   * 
   * @param cartId - Cart ID (defaults to current cart)
   * @returns Promise resolving to cart or null
   */
  async getCart(cartId?: string): Promise<Cart | null> {
    const id = cartId || this._cartId;
    if (!id) return null;

    try {
      const { data } = await this.client.query<{ cart: Cart }>({
        query: GET_CART,
        variables: { id },
      });

      return data?.cart || null;
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      return null;
    }
  }

  /**
   * Create a new cart
   * 
   * @returns Promise resolving to the created cart
   */
  async createCart(): Promise<Cart> {
    const { data } = await this.client.mutate<CreateCartResponse>({
      mutation: CREATE_CART,
      variables: {
        input: { sessionId: this._sessionId },
      },
    });

    if (!data?.createCart.success || !data.createCart.cart) {
      const error = data?.createCart.errors?.[0];
      throw new Error(error?.message || 'Failed to create cart');
    }

    this.setCartId(data.createCart.cart.id);
    return data.createCart.cart as Cart;
  }

  /**
   * Add a product to the cart
   * 
   * @param productId - Product ID
   * @param quantity - Quantity to add (default: 1)
   * @param variantId - Optional variant ID
   * @returns Promise resolving to updated cart and added item
   */
  async addToCart(
    productId: string,
    quantity: number = 1,
    variantId?: string
  ): Promise<{ cart: Cart; item: CartItem }> {
    // Ensure cart exists
    if (!this._cartId) {
      await this.createCart();
    }

    if (!this._cartId) {
      throw new Error('Failed to initialize cart');
    }

    const { data } = await this.client.mutate<AddToCartResponse>({
      mutation: ADD_TO_CART,
      variables: {
        input: {
          cartId: this._cartId,
          productId,
          quantity,
          variantId,
        },
      },
    });

    if (!data?.addToCart.success || !data.addToCart.cart) {
      const error = data?.addToCart.errors?.[0];
      throw new Error(error?.message || 'Failed to add to cart');
    }

    return {
      cart: data.addToCart.cart as Cart,
      item: data.addToCart.item as CartItem,
    };
  }

  /**
   * Update quantity of a cart item
   * 
   * @param itemId - Cart item ID
   * @param quantity - New quantity
   * @returns Promise resolving to updated cart and item
   */
  async updateCartItem(
    itemId: string,
    quantity: number
  ): Promise<{ cart: Cart; item: CartItem }> {
    if (!this._cartId) {
      throw new Error('No active cart');
    }

    const { data } = await this.client.mutate<UpdateCartItemResponse>({
      mutation: UPDATE_CART_ITEM,
      variables: {
        input: {
          cartId: this._cartId,
          itemId,
          quantity,
        },
      },
    });

    if (!data?.updateCartItem.success || !data.updateCartItem.cart) {
      const error = data?.updateCartItem.errors?.[0];
      throw new Error(error?.message || 'Failed to update cart item');
    }

    return {
      cart: data.updateCartItem.cart as Cart,
      item: data.updateCartItem.item as CartItem,
    };
  }

  /**
   * Remove an item from the cart
   * 
   * @param itemId - Cart item ID
   * @returns Promise resolving to updated cart
   */
  async removeFromCart(itemId: string): Promise<Cart> {
    if (!this._cartId) {
      throw new Error('No active cart');
    }

    const { data } = await this.client.mutate<RemoveFromCartResponse>({
      mutation: REMOVE_FROM_CART,
      variables: {
        input: {
          cartId: this._cartId,
          itemId,
        },
      },
    });

    if (!data?.removeFromCart.success || !data.removeFromCart.cart) {
      const error = data?.removeFromCart.errors?.[0];
      throw new Error(error?.message || 'Failed to remove from cart');
    }

    return data.removeFromCart.cart as Cart;
  }

  /**
   * Clear the current cart ID from storage
   */
  clearCart(): void {
    this._cartId = null;
    if (this.storage) {
      this.storage.removeItem(this.CART_ID_KEY);
    }
  }

  // ==================== Coupon/Discount Operations ====================

  /**
   * Apply a coupon code to the cart
   * 
   * @param code - Coupon code to apply
   * @param sessionId - Optional session ID for checkout context
   * @returns Promise resolving to updated cart with discount applied
   */
  async applyCoupon(code: string, sessionId?: string): Promise<Cart> {
    if (!this._cartId) {
      throw new Error('No active cart');
    }

    const { data } = await this.client.mutate<ApplyDiscountResponse>({
      mutation: APPLY_COUPON,
      variables: {
        input: {
          cartId: this._cartId,
          code,
          sessionId,
        },
      },
    });

    if (!data?.applyDiscount.success || !data.applyDiscount.cart) {
      const error = data?.applyDiscount.errors?.[0];
      throw new Error(error?.message || 'Failed to apply discount');
    }

    return data.applyDiscount.cart as Cart;
  }

  /**
   * Remove a coupon from the cart
   * 
   * @param code - Coupon code to remove
   * @param sessionId - Optional session ID for checkout context
   * @returns Promise resolving to updated cart with discount removed
   */
  async removeCoupon(code: string, sessionId?: string): Promise<Cart> {
    if (!this._cartId) {
      throw new Error('No active cart');
    }

    // First get the current cart to find the discountId
    const currentCart = await this.getCart();
    if (!currentCart) {
      throw new Error('No active cart');
    }

    // Find the discountId from the applied coupon
    const appliedCoupon = currentCart.appliedCoupons?.find(coupon => coupon.couponCode === code);
    if (!appliedCoupon) {
      throw new Error('Coupon not found in cart');
    }

    const { data } = await this.client.mutate<RemoveDiscountResponse>({
      mutation: REMOVE_COUPON,
      variables: {
        input: {
          cartId: this._cartId,
          discountId: appliedCoupon.discountId,
          sessionId,
        },
      },
    });

    if (!data?.removeDiscount.success || !data.removeDiscount.cart) {
      const error = data?.removeDiscount.errors?.[0];
      throw new Error(error?.message || 'Failed to remove discount');
    }

    return data.removeDiscount.cart as Cart;
  }

  // ==================== Checkout Operations ====================

  /**
   * Create a checkout session from the current cart
   * 
   * @param cartId - Optional cart ID. Uses current cart if not provided.
   * @param customer - Optional customer information
   * @returns Promise resolving to checkout session
   */
  async createCheckout(
    cartId?: string,
    customer?: {
      email: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      isGuest?: boolean;
      billingAddress?: Address;
      shippingAddress?: Address;
    }
  ): Promise<CheckoutSession> {
    const checkoutCartId = cartId || this._cartId;
    if (!checkoutCartId) {
      throw new Error('No active cart');
    }

    const { data } = await this.client.mutate<CreateCheckoutResponse>({
      mutation: CREATE_CHECKOUT,
      variables: {
        input: {
          cartId: checkoutCartId,
          customer,
        },
      },
    });

    if (!data?.createCheckout.success || !data.createCheckout.session) {
      const error = data?.createCheckout.errors?.[0];
      throw new Error(error?.message || 'Failed to create checkout');
    }

    return data.createCheckout.session as CheckoutSession;
  }

  /**
   * Update customer information in checkout session
   * 
   * @param sessionId - Checkout session ID
   * @param customer - Customer information
   * @returns Promise resolving to updated checkout session
   */
  async updateCheckoutCustomer(
    sessionId: string,
    customer: {
      email: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      isGuest?: boolean;
      billingAddress?: Address;
      shippingAddress?: Address;
    }
  ): Promise<CheckoutSession> {
    if (!sessionId) {
      throw new Error('Session ID is required');
    }

    const { data } = await this.client.mutate<UpdateCheckoutCustomerResponse>({
      mutation: UPDATE_CHECKOUT_CUSTOMER,
      variables: {
        input: {
          sessionId,
          customer,
        },
      },
    });

    if (!data?.updateCheckoutCustomer.success || !data.updateCheckoutCustomer.session) {
      const error = data?.updateCheckoutCustomer.errors?.[0];
      throw new Error(error?.message || 'Failed to update customer');
    }

    return data.updateCheckoutCustomer.session as CheckoutSession;
  }

  /**
   * Update shipping information in checkout session
   * 
   * @param sessionId - Checkout session ID
   * @param shipping - Shipping information
   * @returns Promise resolving to updated checkout session
   */
  async updateCheckoutShipping(
    sessionId: string,
    shipping: {
      methodId: string;
      address: Address;
    }
  ): Promise<CheckoutSession> {
    if (!sessionId) {
      throw new Error('Session ID is required');
    }

    const { data } = await this.client.mutate<UpdateCheckoutShippingResponse>({
      mutation: UPDATE_CHECKOUT_SHIPPING,
      variables: {
        input: {
          sessionId,
          shipping,
        },
      },
    });

    if (!data?.updateCheckoutShipping.success || !data.updateCheckoutShipping.session) {
      const error = data?.updateCheckoutShipping.errors?.[0];
      throw new Error(error?.message || 'Failed to update shipping');
    }

    return data.updateCheckoutShipping.session as CheckoutSession;
  }

  /**
   * Process payment for checkout session
   * 
   * @param sessionId - Checkout session ID
   * @param paymentMethodId - Payment method ID
   * @returns Promise resolving to updated checkout session
   */
  async processPayment(sessionId: string, paymentMethodId: string): Promise<CheckoutSession> {
    const { data } = await this.client.mutate<ProcessPaymentResponse>({
      mutation: PROCESS_PAYMENT,
      variables: {
        input: {
          sessionId,
          paymentMethodId,
        },
      },
    });

    if (!data?.processPayment.success || !data.processPayment.session) {
      const error = data?.processPayment.errors?.[0];
      throw new Error(error?.message || 'Failed to process payment');
    }

    return data.processPayment.session as CheckoutSession;
  }

  /**
   * Create an order from checkout session
   * 
   * @param sessionId - Checkout session ID
   * @returns Promise resolving to created order
   */
  async createOrder(sessionId: string): Promise<Order> {
    const { data } = await this.client.mutate<CreateOrderResponse>({
      mutation: CREATE_ORDER,
      variables: {
        input: {
          sessionId,
        },
      },
    });

    if (!data?.createOrder.success || !data.createOrder.order) {
      const error = data?.createOrder.errors?.[0];
      throw new Error(error?.message || 'Failed to create order');
    }

    // Clear cart after successful order
    this.clearCart();

    return data.createOrder.order as Order;
  }

  /**
   * Get order by ID
   * 
   * @param orderId - Order ID
   * @returns Promise resolving to order
   */
  async getOrder(orderId: string): Promise<Order> {
    const { data } = await this.client.query<{ order: Order }>({
      query: GET_ORDER,
      variables: { id: orderId },
    });

    if (!data?.order) {
      throw new Error('Order not found');
    }

    return data.order;
  }

  /**
   * Get direct access to the Apollo Client instance
   * For advanced use cases
   */
  getApolloClient(): ApolloClient {
    return this.client;
  }
}

