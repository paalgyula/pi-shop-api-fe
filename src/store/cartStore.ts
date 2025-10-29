import { create } from 'zustand';
import { gql } from '@apollo/client';
import { apolloClient } from '../apollo-client';
import { v4 as uuidv4 } from 'uuid';
import type {
  Cart,
  CreateCartResponse,
  AddToCartResponse,
  RemoveFromCartResponse,
  UpdateCartItemResponse,
  ApplyDiscountResponse,
  RemoveDiscountResponse,
} from '../types';

const CART_ID_KEY = 'pishop_cart_id';
const SESSION_ID_KEY = 'pishop_session_id';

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

interface CartStore {
  cart: Cart | null;
  cartLoading: boolean;
  cartId: string | null;
  sessionId: string;
  isOpen: boolean;
  
  // Actions
  setOpen: (open: boolean) => void;
  toggleCart: () => void;
  loadCart: () => Promise<void>;
  createCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  updateCartItem: (itemId: string, quantity: number) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: (code: string) => Promise<void>;
}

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
      discount {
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

// Helper functions
const getSessionId = (): string => {
  let sid = localStorage.getItem(SESSION_ID_KEY);
  if (!sid) {
    sid = uuidv4();
    localStorage.setItem(SESSION_ID_KEY, sid);
  }
  return sid;
};

const getCartId = (): string | null => {
  return localStorage.getItem(CART_ID_KEY);
};

const setCartId = (cartId: string) => {
  localStorage.setItem(CART_ID_KEY, cartId);
};

export const useCartStore = create<CartStore>((set, get) => ({
  cart: null,
  cartLoading: false,
  cartId: getCartId(),
  sessionId: getSessionId(),
  isOpen: false,

  setOpen: (open: boolean) => set({ isOpen: open }),
  
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

  loadCart: async () => {
    const { cartId } = get();
    if (!cartId) return;

    set({ cartLoading: true });
    try {
      const { data } = await apolloClient.query<{ cart: Cart }>({
        query: GET_CART,
        variables: { id: cartId },
        fetchPolicy: 'network-only',
      });

      if (data?.cart) {
        set({ cart: data.cart, cartLoading: false });
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
      set({ cartLoading: false });
    }
  },

  createCart: async () => {
    const { sessionId } = get();
    
    try {
      const { data } = await apolloClient.mutate<CreateCartResponse>({
        mutation: CREATE_CART,
        variables: {
          input: { sessionId },
        },
      });

      if (data?.createCart.success && data.createCart.cart) {
        const newCartId = data.createCart.cart.id;
        setCartId(newCartId);
        set({ 
          cartId: newCartId,
          cart: data.createCart.cart as Cart,
        });
      }
    } catch (error) {
      console.error('Failed to create cart:', error);
      throw error;
    }
  },

  addToCart: async (productId: string, quantity: number = 1) => {
    let { cartId } = get();
    
    // Ensure cart exists
    if (!cartId) {
      await get().createCart();
      cartId = get().cartId;
    }

    if (!cartId) {
      throw new Error('Failed to create cart');
    }

    try {
      const { data } = await apolloClient.mutate<AddToCartResponse>({
        mutation: ADD_TO_CART,
        variables: {
          input: {
            cartId,
            productId,
            quantity,
          },
        },
      });

      if (data?.addToCart.success && data.addToCart.cart) {
        set({ cart: data.addToCart.cart as Cart });
      } else {
        throw new Error(data?.addToCart.errors?.[0]?.message || 'Failed to add to cart');
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
      throw error;
    }
  },

  removeFromCart: async (itemId: string) => {
    const { cartId } = get();
    if (!cartId) return;

    try {
      const { data } = await apolloClient.mutate<RemoveFromCartResponse>({
        mutation: REMOVE_FROM_CART,
        variables: {
          input: {
            cartId,
            itemId,
          },
        },
      });

      if (data?.removeFromCart.success && data.removeFromCart.cart) {
        set({ cart: data.removeFromCart.cart as Cart });
      } else {
        throw new Error(data?.removeFromCart.errors?.[0]?.message || 'Failed to remove from cart');
      }
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      throw error;
    }
  },

  updateCartItem: async (itemId: string, quantity: number) => {
    const { cartId } = get();
    if (!cartId) return;

    try {
      const { data } = await apolloClient.mutate<UpdateCartItemResponse>({
        mutation: UPDATE_CART_ITEM,
        variables: {
          input: {
            cartId,
            itemId,
            quantity,
          },
        },
      });

      if (data?.updateCartItem.success && data.updateCartItem.cart) {
        set({ cart: data.updateCartItem.cart as Cart });
      } else {
        throw new Error(data?.updateCartItem.errors?.[0]?.message || 'Failed to update cart item');
      }
    } catch (error) {
      console.error('Failed to update cart item:', error);
      throw error;
    }
  },

  applyCoupon: async (code: string) => {
    const { cartId } = get();
    if (!cartId) {
      throw new Error('No active cart');
    }

    try {
      const { data } = await apolloClient.mutate<ApplyDiscountResponse>({
        mutation: APPLY_COUPON,
        variables: {
          input: {
            cartId,
            code,
          },
        },
      });

      if (data?.applyDiscount.success && data.applyDiscount.cart) {
        set({ cart: data.applyDiscount.cart as Cart });
      } else {
        throw new Error(data?.applyDiscount.errors?.[0]?.message || 'Failed to apply discount');
      }
    } catch (error) {
      console.error('Failed to apply coupon:', error);
      throw error;
    }
  },

  removeCoupon: async (code: string) => {
    const { cartId, cart } = get();
    if (!cartId) {
      throw new Error('No active cart');
    }

    // Find the applied coupon by coupon code
    const appliedCoupon = cart?.appliedCoupons?.find(coupon => coupon.couponCode === code);
    if (!appliedCoupon) {
      throw new Error('Coupon not found in cart');
    }

    try {
      const { data } = await apolloClient.mutate<RemoveDiscountResponse>({
        mutation: REMOVE_COUPON,
        variables: {
          input: {
            cartId,
            discountId: appliedCoupon.discountId,
          },
        },
      });

      if (data?.removeDiscount.success && data.removeDiscount.cart) {
        set({ cart: data.removeDiscount.cart as Cart });
      } else {
        throw new Error(data?.removeDiscount.errors?.[0]?.message || 'Failed to remove discount');
      }
    } catch (error) {
      console.error('Failed to remove coupon:', error);
      throw error;
    }
  },
}));

