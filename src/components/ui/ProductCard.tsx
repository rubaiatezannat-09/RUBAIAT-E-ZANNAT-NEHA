import { Heart, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { formatBdt } from '../../lib/format';
import type { Product } from '../../shared/types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const [adding, setAdding] = useState(false);

  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];
  const minPrice = Math.min(...product.variants.map((v) => v.priceBdt));
  const maxPrice = Math.max(...product.variants.map((v) => v.priceBdt));
  const priceDisplay =
    minPrice === maxPrice
      ? formatBdt(minPrice)
      : `${formatBdt(minPrice)} – ${formatBdt(maxPrice)}`;

  const uniqueColours = Array.from(
    new Map(product.variants.map((v) => [v.colour, v.colourHex])).entries()
  );

  const primaryImage = product.images[0];
  const saved = isWishlisted(product.id);

  const handleQuickAdd = async () => {
    if (!defaultVariant || adding) return;
    setAdding(true);
    try {
      await addToCart(defaultVariant.id, 1);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group flex flex-col rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-sm">
      <div className="relative aspect-[4/3] w-full bg-[#FFF9F2] overflow-hidden">
        <Link
          to={`/product/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          <SafeImage
            src={primaryImage?.url ?? ''}
            alt={primaryImage?.altText ?? product.name}
            fallbackTitle={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>
        <button
          type="button"
          onClick={() => void toggleWishlist(product.id)}
          aria-label={
            saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
          }
          aria-pressed={saved}
          className="absolute top-3 right-3 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-[#FFFFFF]/95 border border-[#E8DFF0] text-[#68458A] hover:bg-[#FFF9F2] cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 ${saved ? 'fill-[#68458A] text-[#68458A]' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-[#5C4D6E]">
          <span>{product.categoryName}</span>
          {product.priceIsPlaceholder && (
            <>
              <span aria-hidden="true">·</span>
              <span>Price placeholder</span>
            </>
          )}
        </div>

        <h3 className="mt-1.5 text-lg font-semibold text-[#23192D] leading-snug">
          <Link
            to={`/product/${product.slug}`}
            className="hover:text-[#68458A] transition-colors"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-1.5 text-sm text-[#5C4D6E] line-clamp-2 flex-1">
          {product.subtitle}
        </p>

        {uniqueColours.length > 0 && (
          <div className="mt-3 flex items-center gap-2 text-xs text-[#5C4D6E]">
            <span className="sr-only">Available colours:</span>
            {uniqueColours.map(([colourName, hex]) => (
              <span key={colourName} className="inline-flex items-center gap-1.5">
                <span
                  className="h-3.5 w-3.5 rounded-full border border-[#23192D]/20"
                  style={{ backgroundColor: hex }}
                  aria-hidden="true"
                />
                <span>{colourName}</span>
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-[#E8DFF0] flex items-center justify-between gap-3">
          <p className="text-base font-bold tabular-nums text-[#23192D]">
            {priceDisplay}
          </p>

          <div className="flex items-center gap-2">
            <Link
              to={`/product/${product.slug}`}
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#E8DFF0] px-3.5 text-xs font-semibold text-[#23192D] hover:border-[#68458A] hover:text-[#68458A] whitespace-nowrap shrink-0"
            >
              Details
            </Link>
            {defaultVariant && (
              <button
                type="button"
                onClick={() => void handleQuickAdd()}
                disabled={adding || defaultVariant.stock <= 0}
                aria-label={`Add default ${product.name} (${defaultVariant.colour}, ${defaultVariant.size}) to cart`}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#68458A] px-3.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#563774] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{adding ? 'Adding...' : 'Add'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
