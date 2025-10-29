import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../utils/formatPrice';
import type { Product } from '../types';

const GET_PRODUCT = gql`
  query GetProduct($slug: String!) {
    product(slug: $slug) {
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

interface ProductDetailProps {
  onAddToCart: (productId: string) => void;
}

export function ProductDetail({ onAddToCart }: ProductDetailProps) {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data, loading, error } = useQuery<{ product: Product }>(GET_PRODUCT, {
    variables: { slug },
    skip: !slug,
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-gray-700 border-t-blue-400 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-400">Loading product...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <p className="text-red-400 text-lg mb-4">Error loading product: {error.message}</p>
        <Link to="/" className="text-blue-400 hover:underline">
          Back to Products
        </Link>
      </div>
    );
  }

  const product = data?.product;

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <p className="text-gray-400 text-lg mb-4">Product not found</p>
        <Link to="/" className="text-blue-400 hover:underline">
          Back to Products
        </Link>
      </div>
    );
  }

  const isOutOfStock = 
    product.inventory?.trackQuantity &&
    !product.inventory?.quantity &&
    !product.inventory?.allowBackorder;

  const handleAddToCart = async () => {
    try {
      await onAddToCart(product.id);
      alert('Product added to cart!');
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Failed to add to cart. Please try again.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      <div className="bg-gray-900 border border-gray-800 rounded-xl shadow-2xl overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            {product.images.length > 0 ? (
              <div className="space-y-4">
                <img
                  src={product.images[0].url}
                  alt={product.images[0].altText || product.name}
                  className="w-full h-96 object-contain bg-gray-950 rounded-lg"
                />
                {product.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {product.images.slice(1).map((image) => (
                      <img
                        key={image.id}
                        src={image.url}
                        alt={image.altText || product.name}
                        className="w-full h-24 object-cover rounded-md cursor-pointer hover:opacity-75 transition-opacity"
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full h-96 bg-gray-800 flex items-center justify-center text-gray-600 font-medium rounded-lg">
                No Image Available
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-col">
            <div className="flex-grow">
              <h1 className="text-3xl font-bold text-white mb-4">{product.name}</h1>
              
              {/* SKU */}
              <p className="text-sm text-gray-500 mb-4">SKU: {product.sku}</p>

              {/* Price */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-3xl font-bold text-white">
                  {formatPrice(product.basePrice.amount, product.basePrice.currencyCode)}
                </span>
                {product.compareAtPrice && (
                  <div className="flex flex-col">
                    <span className="text-lg text-gray-500 line-through">
                      {formatPrice(product.compareAtPrice.amount, product.compareAtPrice.currencyCode)}
                    </span>
                    <span className="text-sm text-green-400 font-medium">
                      Save{' '}
                      {formatPrice(
                        product.compareAtPrice.amount - product.basePrice.amount,
                        product.basePrice.currencyCode
                      )}
                    </span>
                  </div>
                )}
              </div>

              {/* Short Description */}
              {product.shortDescription && (
                <p className="text-lg text-gray-300 mb-6 leading-relaxed">
                  {product.shortDescription}
                </p>
              )}

              {/* Inventory Status */}
              {product.inventory && product.inventory.trackQuantity && (
                <div className="mb-6">
                  {product.inventory.quantity && product.inventory.quantity > 0 ? (
                    <div className="flex items-center text-green-400">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="font-medium">In Stock ({product.inventory.quantity} available)</span>
                    </div>
                  ) : product.inventory.allowBackorder ? (
                    <div className="flex items-center text-amber-400">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <span className="font-medium">Available (Ships on Backorder)</span>
                    </div>
                  ) : (
                    <div className="flex items-center text-red-400">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <span className="font-medium">Out of Stock</span>
                    </div>
                  )}
                </div>
              )}

              {/* Tags */}
              {product.tags && product.tags.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-400 mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-800 text-gray-300 text-sm rounded-full border border-gray-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="w-full py-4 px-6 bg-blue-600 text-white font-semibold text-lg rounded-lg transition-colors duration-200 hover:bg-blue-500 disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-500"
            >
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>

        {/* Full Description */}
        {product.description && (
          <div className="border-t border-gray-800 p-8">
            <h2 className="text-2xl font-bold text-white mb-4">Description</h2>
            <div className="prose max-w-none text-gray-300 leading-relaxed">
              {product.description.split('\n').map((paragraph, index) => (
                <p key={index} className="mb-4">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

