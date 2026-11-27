import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { SafeImage } from '../components/ui/SafeImage';
import { Spinner } from '../components/ui/Spinner';
import { useStore } from '../context/StoreContext';
import { formatBdt } from '../lib/format';

export function WishlistPage() {
  const { wishlist, wishlistLoading, toggleWishlist, addToCart } = useStore();

  if (wishlistLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Spinner label="Loading saved items..." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-[#23192D]">Saved Wishlist</h1>
      <p className="mt-1.5 text-sm text-[#5C4D6E]">
        Keep items you are considering in one calm list.
      </p>

      <div className="mt-8">
        {wishlist.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-6 w-6" aria-hidden="true" />}
            title="Your wishlist is empty"
            description="Tap the heart icon on any ComfortCare product to save it here."
            action={
              <Link to="/shop">
                <Button>Explore Products</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {wishlist.map(({ product }) => {
              const defVariant =
                product.variants.find((v) => v.isDefault) ?? product.variants[0];
              return (
                <article
                  key={product.id}
                  className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] overflow-hidden flex flex-col"
                >
                  <Link
                    to={`/product/${product.slug}`}
                    className="aspect-[4/3] bg-[#FFF9F2] overflow-hidden block"
                  >
                    <SafeImage
                      src={product.images[0]?.url ?? ''}
                      alt={product.images[0]?.altText ?? product.name}
                      fallbackTitle={product.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#5C4D6E]">{product.categoryName}</p>
                      <h2 className="mt-1 text-lg font-semibold text-[#23192D]">
                        <Link
                          to={`/product/${product.slug}`}
                          className="hover:text-[#68458A]"
                        >
                          {product.name}
                        </Link>
                      </h2>
                      {defVariant && (
                        <p className="mt-1 text-sm font-bold tabular-nums text-[#23192D]">
                          {formatBdt(defVariant.priceBdt)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-[#E8DFF0]">
                      {defVariant && (
                        <Button
                          variant="primary"
                          className="flex-1"
                          onClick={() => void addToCart(defVariant.id, 1)}
                        >
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                          <span>Add to Cart</span>
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        aria-label={`Remove ${product.name} from wishlist`}
                        onClick={() => void toggleWishlist(product.id)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
