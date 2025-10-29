import { useState, useEffect, useCallback } from 'react';
import { gql } from '@apollo/client';
import { useMutation, useQuery } from '@apollo/client/react';
import { v4 as uuidv4 } from 'uuid';
import type {
  Cart,
  CreateCartResponse,
  AddToCartResponse,
  RemoveFromCartResponse,
  UpdateCartItemResponse,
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
          total {
            amount
            currencyCode
          }
          itemCount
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
      }
      errors {
        code
        message
        field
      }
    }
  }
`;

export function useCart() {
  const [cartId, setCartId] = useState<string | null>(() => {
    return localStorage.getItem(CART_ID_KEY);
  });

  const [sessionId] = useState<string>(() => {
    let sid = localStorage.getItem(SESSION_ID_KEY);
    if (!sid) {
      sid = uuidv4();
      localStorage.setItem(SESSION_ID_KEY, sid);
    }
    return sid;
  });

  const { data: cartData, loading: cartLoading, refetch: refetchCart } = useQuery<{ cart: Cart }>(GET_CART, {
    variables: { id: cartId },
    skip: !cartId,
    fetchPolicy: 'cache-and-network',
  });

  const [createCartMutation] = useMutation<CreateCartResponse>(CREATE_CART);
  const [addToCartMutation] = useMutation<AddToCartResponse>(ADD_TO_CART);
  const [removeFromCartMutation] = useMutation<RemoveFromCartResponse>(REMOVE_FROM_CART);
  const [updateCartItemMutation] = useMutation<UpdateCartItemResponse>(UPDATE_CART_ITEM);

  const createCart = useCallback(async () => {
    const { data } = await createCartMutation({
      variables: {
        input: {
          sessionId,
        },
      },
    });

    if (data?.createCart.success && data.createCart.cart) {
      const newCartId = data.createCart.cart.id;
      setCartId(newCartId);
      localStorage.setItem(CART_ID_KEY, newCartId);
      return data.createCart.cart;
    }

    return null;
  }, [createCartMutation, sessionId, setCartId]);

  const ensureCart = async () => {
    if (!cartId) {
      return await createCart();
    }
    return cartData?.cart || null;
  };

  const addToCart = async (productId: string, quantity: number = 1) => {
    await ensureCart();
    
    if (!cartId) {
      throw new Error('Failed to create cart');
    }

    const { data } = await addToCartMutation({
      variables: {
        input: {
          cartId,
          productId,
          quantity,
        },
      },
    });

    if (data?.addToCart.success) {
      await refetchCart();
      return data.addToCart.cart;
    }

    throw new Error(data?.addToCart.errors?.[0]?.message || 'Failed to add to cart');
  };

  const removeFromCart = async (itemId: string) => {
    if (!cartId) return;

    const { data } = await removeFromCartMutation({
      variables: {
        input: {
          cartId,
          itemId,
        },
      },
    });

    if (data?.removeFromCart.success) {
      await refetchCart();
      return data.removeFromCart.cart;
    }

    throw new Error(data?.removeFromCart.errors?.[0]?.message || 'Failed to remove from cart');
  };

  const updateCartItem = async (itemId: string, quantity: number) => {
    if (!cartId) return;

    const { data } = await updateCartItemMutation({
      variables: {
        input: {
          cartId,
          itemId,
          quantity,
        },
      },
    });

    if (data?.updateCartItem.success) {
      await refetchCart();
      return data.updateCartItem.cart;
    }

    throw new Error(data?.updateCartItem.errors?.[0]?.message || 'Failed to update cart item');
  };

  useEffect(() => {
    if (!cartId) {
      createCart();
    }
  }, [cartId, createCart]);

  return {
    cart: cartData?.cart,
    cartLoading,
    addToCart,
    removeFromCart,
    updateCartItem,
    refetchCart,
  };
}
