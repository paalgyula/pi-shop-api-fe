#!/usr/bin/env ts-node
/**
 * Example CLI tool using the PiShop headless client
 * 
 * Usage:
 *   ts-node examples/cli-example.ts products
 *   ts-node examples/cli-example.ts product <slug>
 *   ts-node examples/cli-example.ts add <productId> <quantity>
 *   ts-node examples/cli-example.ts cart
 */

import { PiShopClient } from '../src/client';

// Custom storage for Node.js (since localStorage isn't available)
class NodeStorage implements Storage {
  private data: Map<string, string> = new Map();
  
  get length() { 
    return this.data.size;
  }
  
  getItem(key: string): string | null { 
    return this.data.get(key) || null;
  }
  
  setItem(key: string, value: string): void { 
    this.data.set(key, value);
  }
  
  removeItem(key: string): void { 
    this.data.delete(key);
  }
  
  clear(): void { 
    this.data.clear();
  }
  
  key(index: number): string | null { 
    return Array.from(this.data.keys())[index] || null;
  }
}

// Initialize client
const client = new PiShopClient({
  apiUrl: process.env.VITE_GRAPHQL_URL || 'http://api.pishop.lab:8000/graphql',
  storage: new NodeStorage()
});

// Command handlers
async function listProducts() {
  console.log('Fetching products...\n');
  const products = await client.getProducts({
    pagination: { page: 1, limit: 20 },
    filter: { isActive: true }
  });
  
  console.table(products.map(p => ({
    id: p.id.substring(0, 8),
    name: p.name,
    sku: p.sku,
    price: `${p.basePrice.amount / 100} ${p.basePrice.currencyCode}`,
    stock: p.inventory?.trackQuantity 
      ? p.inventory.quantity || 0 
      : 'N/A'
  })));
  
  console.log(`\nTotal: ${products.length} products`);
}

async function getProductDetails(slug: string) {
  console.log(`Fetching product: ${slug}...\n`);
  const product = await client.getProduct(slug);
  
  if (!product) {
    console.log('Product not found');
    return;
  }
  
  console.log('Product Details:');
  console.log('================');
  console.log('ID:', product.id);
  console.log('Name:', product.name);
  console.log('SKU:', product.sku);
  console.log('Price:', product.basePrice.amount / 100, product.basePrice.currencyCode);
  if (product.compareAtPrice) {
    console.log('Compare At:', product.compareAtPrice.amount / 100, product.compareAtPrice.currencyCode);
  }
  console.log('Description:', product.description || 'N/A');
  console.log('Tags:', product.tags.join(', ') || 'None');
  
  if (product.inventory?.trackQuantity) {
    console.log('Stock:', product.inventory.quantity || 0);
    console.log('Backorder:', product.inventory.allowBackorder ? 'Yes' : 'No');
  }
  
  console.log('Images:', product.images.length);
  product.images.forEach((img, i) => {
    console.log(`  ${i + 1}. ${img.url}`);
  });
}

async function addToCart(productId: string, quantity: string) {
  const qty = parseInt(quantity) || 1;
  console.log(`Adding product ${productId} to cart (qty: ${qty})...\n`);
  
  const result = await client.addToCart(productId, qty);
  
  console.log('✓ Added to cart!');
  console.log('\nCart Summary:');
  console.log('=============');
  console.log('Cart ID:', result.cart.id);
  console.log('Total Items:', result.cart.totals.itemCount);
  console.log('Subtotal:', result.cart.totals.subtotal.amount / 100, result.cart.totals.subtotal.currencyCode);
  console.log('Total:', result.cart.totals.total.amount / 100, result.cart.totals.total.currencyCode);
}

async function viewCart() {
  console.log('Fetching cart...\n');
  const cart = await client.getCart();
  
  if (!cart || cart.items.length === 0) {
    console.log('Cart is empty');
    return;
  }
  
  console.log('Cart ID:', cart.id);
  console.log('Session:', cart.sessionId);
  console.log('\nItems:');
  console.table(cart.items.map(item => ({
    id: item.id.substring(0, 8),
    product: item.product.name,
    qty: item.quantity,
    price: `${item.unitPrice.amount / 100} ${item.unitPrice.currencyCode}`,
    total: `${item.totalPrice.amount / 100} ${item.totalPrice.currencyCode}`
  })));
  
  console.log('\nTotals:');
  console.log('-------');
  console.log('Subtotal:', cart.totals.subtotal.amount / 100, cart.totals.subtotal.currencyCode);
  if (cart.totals.tax.amount > 0) {
    console.log('Tax:', cart.totals.tax.amount / 100, cart.totals.tax.currencyCode);
  }
  if (cart.totals.shipping.amount > 0) {
    console.log('Shipping:', cart.totals.shipping.amount / 100, cart.totals.shipping.currencyCode);
  }
  if (cart.totals.discount.amount > 0) {
    console.log('Discount:', cart.totals.discount.amount / 100, cart.totals.discount.currencyCode);
  }
  console.log('Total:', cart.totals.total.amount / 100, cart.totals.total.currencyCode);
  
  if (cart.discounts && cart.discounts.length > 0) {
    console.log('\nApplied Discounts:');
    cart.discounts.forEach(discount => {
      console.log(`  - ${discount.code} (${discount.type}): ${discount.description || 'N/A'}`);
    });
  }
}

async function applyCoupon(code: string) {
  console.log(`Applying coupon: ${code}...\n`);
  
  try {
    const cart = await client.applyCoupon(code);
    
    console.log('✓ Coupon applied successfully!');
    console.log('\nCart Summary:');
    console.log('=============');
    console.log('Subtotal:', cart.totals.subtotal.amount / 100, cart.totals.subtotal.currencyCode);
    console.log('Discount:', cart.totals.discount.amount / 100, cart.totals.discount.currencyCode);
    console.log('Total:', cart.totals.total.amount / 100, cart.totals.total.currencyCode);
    
    if (cart.discounts && cart.discounts.length > 0) {
      console.log('\nApplied Discounts:');
      cart.discounts.forEach(discount => {
        console.log(`  - ${discount.code} (${discount.type}): ${discount.description || 'N/A'}`);
      });
    }
  } catch (error) {
    console.error('Failed to apply coupon:', error instanceof Error ? error.message : error);
  }
}

async function removeCoupon(code: string) {
  console.log(`Removing coupon: ${code}...\n`);
  
  try {
    const cart = await client.removeCoupon(code);
    
    console.log('✓ Coupon removed successfully!');
    console.log('\nCart Summary:');
    console.log('=============');
    console.log('Subtotal:', cart.totals.subtotal.amount / 100, cart.totals.subtotal.currencyCode);
    console.log('Discount:', cart.totals.discount.amount / 100, cart.totals.discount.currencyCode);
    console.log('Total:', cart.totals.total.amount / 100, cart.totals.total.currencyCode);
  } catch (error) {
    console.error('Failed to remove coupon:', error instanceof Error ? error.message : error);
  }
}

// Main CLI handler
async function main() {
  const [,, command, ...args] = process.argv;
  
  try {
    switch (command) {
      case 'products':
        await listProducts();
        break;
      
      case 'product':
        if (!args[0]) {
          console.error('Usage: product <slug>');
          process.exit(1);
        }
        await getProductDetails(args[0]);
        break;
      
      case 'add':
        if (!args[0]) {
          console.error('Usage: add <productId> [quantity]');
          process.exit(1);
        }
        await addToCart(args[0], args[1] || '1');
        break;
      
      case 'cart':
        await viewCart();
        break;
      
      case 'coupon':
        if (args.length < 1) {
          console.log('Usage: coupon <code>');
          break;
        }
        await applyCoupon(args[0]);
        break;
      
      case 'remove-coupon':
        if (args.length < 1) {
          console.log('Usage: remove-coupon <code>');
          break;
        }
        await removeCoupon(args[0]);
        break;
      
      default:
        console.log('PiShop CLI');
        console.log('==========');
        console.log('');
        console.log('Commands:');
        console.log('  products              List all products');
        console.log('  product <slug>        View product details');
        console.log('  add <id> [qty]        Add product to cart');
        console.log('  cart                  View cart');
        console.log('  coupon <code>         Apply coupon to cart');
        console.log('  remove-coupon <code>  Remove coupon from cart');
        console.log('');
        console.log('Examples:');
        console.log('  ts-node examples/cli-example.ts products');
        console.log('  ts-node examples/cli-example.ts product raspberry-pi-5');
        console.log('  ts-node examples/cli-example.ts add 123e4567-e89b-12d3-a456-426614174000 2');
        console.log('  ts-node examples/cli-example.ts cart');
        console.log('  ts-node examples/cli-example.ts coupon SUMMER2024');
        console.log('  ts-node examples/cli-example.ts remove-coupon SUMMER2024');
    }
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

main();

