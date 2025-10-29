import { useState, useMemo } from 'react';
import { useApolloClient } from '@apollo/client/react';
import { PiShopClient } from '../client/PiShopClient';
import type {
  CheckoutSession,
  Address,
} from '../types';

export function useCheckout() {
  const apolloClient = useApolloClient();
  const [checkoutSession, setCheckoutSession] = useState<CheckoutSession | null>(null);
  const [currentStep, setCurrentStep] = useState<'customer' | 'shipping' | 'payment' | 'review'>('customer');
  const [loading, setLoading] = useState(false);

  const client = useMemo(() => {
    return new PiShopClient({
      apiUrl: '', // Will use the existing Apollo client
    });
  }, []);

  // Override the client's Apollo instance with the one from the hook
  const piShopClient = useMemo(() => {
    const instance = client as unknown as { client: typeof apolloClient };
    instance.client = apolloClient;
    return client;
  }, [client, apolloClient]);

  const createCheckout = async (
    cartId: string,
    customer?: {
      email: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      isGuest?: boolean;
      billingAddress?: Address;
      shippingAddress?: Address;
    }
  ) => {
    setLoading(true);
    try {
      const session = await piShopClient.createCheckout(cartId, customer);
      setCheckoutSession(session);
      return session;
    } finally {
      setLoading(false);
    }
  };

  const updateCustomer = async (sessionId: string, customer: {
    email: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    isGuest?: boolean;
    billingAddress?: Address;
    shippingAddress?: Address;
  }) => {
    setLoading(true);
    try {
      const session = await piShopClient.updateCheckoutCustomer(sessionId, customer);
      setCheckoutSession(session);
      return session;
    } finally {
      setLoading(false);
    }
  };

  const updateShipping = async (sessionId: string, shipping: {
    methodId: string;
    address: Address;
  }) => {
    setLoading(true);
    try {
      const session = await piShopClient.updateCheckoutShipping(sessionId, shipping);
      setCheckoutSession(session);
      return session;
    } finally {
      setLoading(false);
    }
  };

  const processPayment = async (sessionId: string, paymentMethodId: string) => {
    setLoading(true);
    try {
      const session = await piShopClient.processPayment(sessionId, paymentMethodId);
      setCheckoutSession(session);
      return session;
    } finally {
      setLoading(false);
    }
  };

  const createOrder = async (sessionId: string) => {
    setLoading(true);
    try {
      const order = await piShopClient.createOrder(sessionId);
      return order;
    } finally {
      setLoading(false);
    }
  };

  const applyCoupon = async (code: string) => {
    setLoading(true);
    try {
      const cart = await piShopClient.applyCoupon(code, checkoutSession?.id);
      // Update the checkout session with the new cart data
      if (checkoutSession) {
        setCheckoutSession({
          ...checkoutSession,
          cart: cart,
          totals: {
            ...checkoutSession.totals,
            subtotal: cart.totals.subtotal,
            tax: cart.totals.tax,
            shipping: cart.totals.shipping,
            discount: cart.totals.discount,
            total: cart.totals.total,
            currency: cart.totals.subtotal.currencyCode,
          },
        });
      }
      return cart;
    } finally {
      setLoading(false);
    }
  };

  const removeCoupon = async (code: string) => {
    setLoading(true);
    try {
      const cart = await piShopClient.removeCoupon(code, checkoutSession?.id);
      // Update the checkout session with the new cart data
      if (checkoutSession) {
        setCheckoutSession({
          ...checkoutSession,
          cart: cart,
          totals: {
            ...checkoutSession.totals,
            subtotal: cart.totals.subtotal,
            tax: cart.totals.tax,
            shipping: cart.totals.shipping,
            discount: cart.totals.discount,
            total: cart.totals.total,
            currency: cart.totals.subtotal.currencyCode,
          },
        });
      }
      return cart;
    } finally {
      setLoading(false);
    }
  };

  return {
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
  };
}
