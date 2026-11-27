import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Heart, ShoppingBag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { ColourSelector } from '../components/ui/ColourSelector';
import { EmptyState } from '../components/ui/EmptyState';
import { Gallery } from '../components/ui/Gallery';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { SizeSelector } from '../components/ui/SizeSelector';
import { Spinner } from '../components/ui/Spinner';
import { SIZE_GUIDE_PLACEHOLDER } from '../content/siteContent';
import { useStore } from '../context/StoreContext';
import { apiClient } from '../lib/apiClient';
import { formatBdt } from '../lib/format';
import type { Product } from '../shared/types';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart, isWishlisted, toggleWishlist } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedColour, setSelectedColour] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    apiClient
      .getProductBySlug(slug)
      .then((item) => {
        if (!active) return;
        setProduct(item);
        if (item && item.variants.length > 0) {
          const def =
            item.variants.find((v) => v.isDefault) ?? item.variants[0];
          setSelectedColour(def.colour);
          setSelectedSize(def.size);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const colourOptions = useMemo(() => {
    if (!product) return [];
    const map = new Map<string, string>();
    for (const v of product.variants) {
      if (!map.has(v.colour)) map.set(v.colour, v.colourHex);
    }
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [product]);

  const sizeOptions = useMemo(() => {
    if (!product) return [];
    const matching = product.variants.filter((v) => v.colour === selectedColour);
    const list = matching.length > 0 ? matching : product.variants;
    return Array.from(new Set(list.map((v) => v.size)));
  }, [product, selectedColour]);

  useEffect(() => {
    if (sizeOptions.length > 0 && !sizeOptions.includes(selectedSize)) {
      setSelectedSize(sizeOptions[0]);
    }
  }, [sizeOptions, selectedSize]);

  const activeVariant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find(
        (v) => v.colour === selectedColour && v.size === selectedSize
      ) ??
      product.variants[0] ??
      null
    );
  }, [product, selectedColour, selectedSize]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Spinner label="Loading product details..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <EmptyState
          title="Product not found"
          description="We could not find that item. Browse our collection to view all ComfortCare options."
          action={
            <Link to="/shop">
              <Button>Back to Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const saved = isWishlisted(product.id);

  const handleAdd = async () => {
    if (!activeVariant || adding) return;
    setAdding(true);
    try {
      await addToCart(activeVariant.id, quantity);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        to="/shop"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#68458A] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Shop</span>
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        {/* Left: Sticky Image Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <Gallery
            images={product.images}
            productName={product.name}
            preferredColour={selectedColour}
          />
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 sm:p-8">
          <p className="text-xs font-semibold text-[#68458A]">
            {product.categoryName} · SKU {activeVariant?.sku ?? 'TBC'}
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#23192D]">
            {product.name}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#5C4D6E]">
            {product.subtitle}
          </p>

          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold tabular-nums text-[#23192D]">
              {activeVariant ? formatBdt(activeVariant.priceBdt) : 'Price TBC'}
            </span>
            {product.priceIsPlaceholder && (
              <span className="text-xs text-[#5C4D6E]">
                (Placeholder price — to be confirmed)
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#23192D]">
            {product.description}
          </p>

          {/* Colour Selector */}
          {colourOptions.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-semibold text-[#23192D] mb-2">
                Colour: <span className="font-normal text-[#5C4D6E]">{selectedColour}</span>
              </p>
              <ColourSelector
                colours={colourOptions}
                selected={selectedColour}
                onSelect={setSelectedColour}
              />
            </div>
          )}

          {/* Size Selector */}
          {sizeOptions.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-[#23192D]">
                  Size / Pack:{' '}
                  <span className="font-normal text-[#5C4D6E]">
                    {selectedSize}
                    {activeVariant ? ` (${activeVariant.fit} fit)` : ''}
                  </span>
                </p>
                <a
                  href="#size-guide"
                  className="text-xs font-semibold text-[#68458A] hover:underline"
                >
                  Size guide
                </a>
              </div>
              <SizeSelector
                sizes={sizeOptions}
                selected={selectedSize}
                onSelect={setSelectedSize}
              />
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={quantity}
              max={Math.min(20, Math.max(1, activeVariant?.stock ?? 1))}
              onChange={setQuantity}
            />
            <Button
              variant="primary"
              size="lg"
              loading={adding}
              disabled={!activeVariant || activeVariant.stock <= 0}
              onClick={() => void handleAdd()}
              className="flex-1 min-w-[180px]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>
                {activeVariant && activeVariant.stock > 0
                  ? 'Add to Cart'
                  : 'Currently Out of Stock'}
              </span>
            </Button>
            <Button
              variant="outline"
              size="lg"
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={saved}
              onClick={() => void toggleWishlist(product.id)}
            >
              <Heart
                className={`h-5 w-5 ${saved ? 'fill-[#68458A] text-[#68458A]' : ''}`}
                aria-hidden="true"
              />
            </Button>
          </div>

          {activeVariant && (
            <p className="mt-3 text-xs text-[#5C4D6E] tabular-nums">
              Availability: {activeVariant.stock > 0 ? `${activeVariant.stock} available in stock` : 'Out of stock'}
            </p>
          )}

          {/* What's Included */}
          {product.whatsIncluded.length > 0 && (
            <div className="mt-7 border-t border-[#E8DFF0] pt-5">
              <h2 className="text-sm font-semibold text-[#23192D]">
                What&apos;s Included
              </h2>
              <ul className="mt-2.5 space-y-2 text-sm text-[#5C4D6E]">
                {product.whatsIncluded.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check
                      className="h-4 w-4 text-[#68458A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Materials & Care */}
          <div className="mt-6 border-t border-[#E8DFF0] pt-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-[#23192D]">
                Materials & Construction
              </h2>
              <p className="mt-1 text-sm text-[#5C4D6E]">{product.materialsNote}</p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#23192D]">
                Care Instructions
              </h2>
              <p className="mt-1 text-sm text-[#5C4D6E]">{product.careNote}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Size Guide Section */}
      <section
        id="size-guide"
        className="mt-12 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 sm:p-8"
      >
        <h2 className="text-xl font-bold text-[#23192D]">
          Size & Fit Guide (To Be Confirmed)
        </h2>
        <p className="mt-1.5 text-sm text-[#5C4D6E]">
          {SIZE_GUIDE_PLACEHOLDER.notice}
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E8DFF0] text-[#5C4D6E]">
                <th className="py-3 pr-4 font-semibold">Size</th>
                <th className="py-3 pr-4 font-semibold">Waist</th>
                <th className="py-3 pr-4 font-semibold">Hip</th>
                <th className="py-3 font-semibold">Fit Feel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFF0] tabular-nums">
              {SIZE_GUIDE_PLACEHOLDER.rows.map((row) => (
                <tr key={row.size}>
                  <td className="py-3 pr-4 font-semibold text-[#23192D]">
                    {row.size}
                  </td>
                  <td className="py-3 pr-4 text-[#5C4D6E]">{row.waistIn}</td>
                  <td className="py-3 pr-4 text-[#5C4D6E]">{row.hipIn}</td>
                  <td className="py-3 text-[#5C4D6E]">{row.recommendedFit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
