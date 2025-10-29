# PiShop Frontend

A modern React/Vite/Apollo Client frontend for the PiShop e-commerce platform.

## Features

- **Product Listing**: Browse all available products with images, prices, and inventory status
- **Product Details**: View detailed product information with images, descriptions, and specifications
- **Dropdown Cart**: Modern dropdown cart with +/- quantity controls and instant updates
- **Cart Management**: View cart totals, discounts, taxes, and shipping costs in a sleek dropdown
- **Responsive Design**: Built with Tailwind CSS for a modern, responsive UI
- **Type Safety**: Full TypeScript support for type-safe development
- **GraphQL Integration**: Apollo Client for efficient data fetching and caching
- **Routing**: React Router for seamless navigation between pages
- **Headless Client**: Framework-agnostic GraphQL client for use in any JavaScript environment

## Tech Stack

- **React 18**: Modern React with hooks
- **Vite**: Fast build tool and dev server
- **TypeScript**: Type-safe development
- **Apollo Client**: GraphQL client for data management
- **Zustand**: Lightweight state management for cart
- **React Router**: Client-side routing and navigation
- **Tailwind CSS**: Utility-first CSS framework
- **UUID**: Session ID generation

## Prerequisites

- Node.js 18+ and npm
- Running PiShop GraphQL API (default: http://api.pishop.lab/graphql)

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update VITE_GRAPHQL_URL in .env if needed
```

## Development

```bash
# Start development server
npm run dev

# Open http://localhost:5173 in your browser
```

The app will hot-reload as you make changes to the code.

## Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
frontend/
├── src/
│   ├── client/            # Headless GraphQL client library
│   │   ├── PiShopClient.ts # Main client class
│   │   ├── index.ts       # Client exports
│   │   └── README.md      # Client documentation
│   ├── components/         # React components
│   │   ├── ProductList.tsx # Product listing component
│   │   ├── ProductDetail.tsx # Product detail page component
│   │   ├── Cart.tsx        # Full-page cart component
│   │   └── CartDropdown.tsx # Cart drawer component
│   ├── hooks/             # Custom React hooks
│   │   └── useCart.ts     # Legacy cart hook (deprecated)
│   ├── store/             # Zustand state management
│   │   └── cartStore.ts   # Cart state store
│   ├── apollo-client.ts   # Apollo Client configuration
│   ├── types.ts           # TypeScript type definitions
│   ├── App.tsx            # Main application component with routing
│   ├── main.tsx           # Application entry point
│   └── index.css          # Tailwind CSS imports
├── examples/              # Usage examples
│   ├── cli-example.ts     # CLI tool example
│   └── browser-example.html # Browser vanilla JS example
├── .env.example           # Environment variables template
├── tailwind.config.js     # Tailwind CSS configuration
├── postcss.config.js      # PostCSS configuration
├── vite.config.ts         # Vite configuration
└── package.json           # Dependencies and scripts
```

## Key Features

### Product Listing

- Displays all active products from the GraphQL API
- Shows product images, names, descriptions, and prices
- Displays inventory status (in stock, backorder, out of stock)
- Responsive grid layout that adapts to screen size
- Add to cart functionality with disabled state for out-of-stock items
- Click on product cards to view detailed product information

### Product Details

- Comprehensive product information page
- Large product image gallery with thumbnails
- Full product description and specifications
- Real-time inventory status
- SKU and product tags display
- Price comparison with compare-at pricing
- Add to cart functionality
- Back navigation to product listing

### Shopping Cart Dropdown

- Modern dropdown cart that appears when clicking the cart icon
- Displays all cart items with product images and details
- Update quantities with +/- buttons directly in the dropdown
- Remove items from cart with a single click
- Shows cart totals including subtotal, tax, shipping, and discounts
- Clickable product links to navigate to product details
- Auto-opens when adding items to cart
- Click outside or press ESC to close
- Persistent cart using localStorage
- Session-based cart management

### State Management

- **Zustand** for cart state management (prevents unnecessary re-renders)
- Apollo Client cache for product data
- Session ID stored in localStorage
- Cart ID persisted across page refreshes
- Optimized state updates for better performance

## Environment Variables

- `VITE_GRAPHQL_URL`: GraphQL API endpoint (default: http://api.pishop.lab/graphql)

## GraphQL API

The frontend communicates with the PiShop GraphQL API using the following operations:

### Queries

- `GetProducts`: Fetch all products with pagination and filtering
- `GetProduct`: Fetch a single product by ID or slug for detail view
- `GetCart`: Fetch cart by ID with all items and totals

### Mutations

- `CreateCart`: Create a new cart with session ID
- `AddToCart`: Add a product to the cart
- `UpdateCartItem`: Update quantity of a cart item
- `RemoveFromCart`: Remove an item from the cart

## Session Management

The app uses UUID v4 to generate unique session IDs that are stored in localStorage. This allows:

- Cart persistence across page refreshes
- Guest checkout functionality
- Future user authentication integration

## Headless Client

This project includes a framework-agnostic headless GraphQL client that can be used independently without React or any UI framework. Perfect for building custom integrations, CLI tools, or using with other frameworks.

### Quick Start

```typescript
import { PiShopClient } from './src/client';

const client = new PiShopClient({
  apiUrl: 'https://api.pishop.com/graphql'
});

// Fetch products
const products = await client.getProducts();

// Add to cart
const result = await client.addToCart(productId, 2);

// Get cart
const cart = await client.getCart();
```

### Features

- ✅ **Framework-agnostic** - Works with React, Vue, Svelte, or vanilla JS
- ✅ **Node.js & Browser** - Use in any JavaScript environment
- ✅ **TypeScript first** - Full type safety and IntelliSense
- ✅ **Session management** - Automatic session and cart persistence
- ✅ **Custom storage** - Bring your own storage adapter

### Documentation

See [src/client/README.md](src/client/README.md) for complete documentation and examples.

### Examples

- **CLI Tool**: See [examples/cli-example.ts](examples/cli-example.ts)
- **Browser**: See [examples/browser-example.html](examples/browser-example.html)

## Development Tips

1. **Hot Reloading**: The Vite dev server supports hot module replacement (HMR)
2. **TypeScript**: All GraphQL responses are fully typed for type safety
3. **Apollo DevTools**: Install Apollo Client DevTools browser extension for debugging
4. **Tailwind CSS**: Use Tailwind utility classes for styling
5. **Headless Client**: Use the client library for custom integrations or other frameworks

## Future Enhancements

- User authentication and login
- Product search and filtering
- Advanced product filtering (by category, price range, tags)
- Checkout flow integration
- Order history
- Discount code application
- Shipping method selection
- Payment processing
- Product reviews and ratings
- Wishlist functionality
