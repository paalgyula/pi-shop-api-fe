/**
 * Format a price amount with Hungarian locale
 * Amounts are stored in smallest currency unit (fillér for HUF)
 * @param amount - Amount in smallest currency unit
 * @param currencyCode - ISO currency code (e.g., 'HUF')
 * @returns Formatted price string
 */
export function formatPrice(amount: number, currencyCode: string): string {
  // Convert from smallest currency unit to main unit
  const mainAmount = amount / 100;
  
  return new Intl.NumberFormat('hu-HU', {
    style: 'currency',
    currency: currencyCode,
  }).format(mainAmount);
}

/**
 * Format a price without currency symbol (for display in lists, comparisons, etc.)
 * @param amount - Amount in smallest currency unit
 * @param currencyCode - ISO currency code (e.g., 'HUF')
 * @returns Formatted price string without currency symbol
 */
export function formatPriceAmount(amount: number, currencyCode: string): string {
  const mainAmount = amount / 100;
  
  return new Intl.NumberFormat('hu-HU', {
    style: 'decimal',
    minimumFractionDigits: currencyCode === 'HUF' ? 0 : 2,
    maximumFractionDigits: currencyCode === 'HUF' ? 0 : 2,
  }).format(mainAmount);
}


