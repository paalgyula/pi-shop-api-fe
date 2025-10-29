import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/formatPrice';
import type { Product } from '../types';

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

interface ProductListProps {
  onAddToCart: (productId: string) => void;
}

export function ProductList({ onAddToCart }: ProductListProps) {
  const { data, loading, error } = useQuery<{ products: Product[] }>(GET_PRODUCTS, {
    variables: {
      pagination: {
        page: 1,
        limit: 20,
      },
      filter: {
        isActive: true,
      },
    },
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-gray-700 border-t-blue-400 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-400">Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <p className="text-red-400 text-lg">Error loading products: {error.message}</p>
      </div>
    );
  }

  const products = data?.products || [];

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <p className="text-gray-400 text-lg">No products available</p>
      </div>
    );
  }

  return (
    <div className="p-5">
      <h2 className="text-3xl font-bold mb-8 text-white">Products</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-900/20"
          >
            <Link to={`/product/${product.slug}`}>
              {product.images.length > 0 ? (
                <img
                  src={product.images[0].url}
                  alt={product.images[0].altText || product.name}
                  className="w-full h-64 object-cover cursor-pointer"
                />
              ) : (
                <div className="w-full h-64 bg-gray-800 flex items-center justify-center text-gray-600 font-medium cursor-pointer">
                  No Image
                </div>
              )}
            </Link>
            <div className="p-6">
              <Link to={`/product/${product.slug}`}>
                <h3 className="text-xl font-semibold text-white mb-2 hover:text-blue-400 transition-colors cursor-pointer">
                  {product.name}
                </h3>
              </Link>
              {product.shortDescription && (
                <p className="text-sm text-gray-400 mb-4 line-clamp-2 leading-relaxed">
                  {product.shortDescription}
                </p>
              )}
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl font-bold text-white">
                  {formatPrice(product.basePrice.amount, product.basePrice.currencyCode)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-base text-gray-500 line-through">
                    {formatPrice(product.compareAtPrice.amount, product.compareAtPrice.currencyCode)}
                  </span>
                )}
              </div>
              {product.inventory && product.inventory.trackQuantity && (
                <div className="mb-4 text-sm">
                  {product.inventory.quantity && product.inventory.quantity > 0 ? (
                    <span className="text-green-400 font-medium">
                      In Stock ({product.inventory.quantity})
                    </span>
                  ) : product.inventory.allowBackorder ? (
                    <span className="text-amber-400 font-medium">Available (Backorder)</span>
                  ) : (
                    <span className="text-red-400 font-medium">Out of Stock</span>
                  )}
                </div>
              )}
              <div className="flex gap-2">
                <button
                  className="flex-grow py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg transition-colors duration-200 hover:bg-blue-500 disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-500"
                  onClick={() => onAddToCart(product.id)}
                  disabled={
                    product.inventory?.trackQuantity &&
                    !product.inventory?.quantity &&
                    !product.inventory?.allowBackorder
                  }
                >
                  Add to Cart
                </button>
                <Link
                  to={`/product/${product.slug}`}
                  className="py-3 px-4 bg-gray-800 text-gray-300 font-semibold rounded-lg transition-colors duration-200 hover:bg-gray-700 flex items-center justify-center"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
