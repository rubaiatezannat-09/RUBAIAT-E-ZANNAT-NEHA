import { useEffect, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ProductCard } from '../components/ui/ProductCard';
import { Spinner } from '../components/ui/Spinner';
import { FIND_YOUR_COMFORT_OPTIONS } from '../content/siteContent';
import { apiClient } from '../lib/apiClient';
import type { Category, Product, ProductQueryParams } from '../shared/types';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? 'all');
  const [colour, setColour] = useState(searchParams.get('colour') ?? 'All');
  const [size, setSize] = useState(searchParams.get('size') ?? 'All');
  const [fit, setFit] = useState(searchParams.get('fit') ?? 'All');
  const [feature, setFeature] = useState(searchParams.get('feature') ?? 'All');
  const [sort, setSort] = useState<ProductQueryParams['sort']>(
    (searchParams.get('sort') as ProductQueryParams['sort']) ?? 'featured'
  );

  useEffect(() => {
    const qSearch = searchParams.get('search') ?? '';
    if (qSearch !== search) setSearch(qSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    apiClient
      .getCategories()
      .then(setCategories)
      .catch(() => {
        // Fallback handled in products state
      });
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    apiClient
      .getProducts({
        search: search.trim() || undefined,
        category,
        colour,
        size,
        fit,
        feature,
        sort,
      })
      .then((list) => {
        if (active) setProducts(list);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load products.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, colour, size, fit, feature, sort]);

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setColour('All');
    setSize('All');
    setFit('All');
    setFeature('All');
    setSort('featured');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-[#23192D]">Shop ComfortCare</h1>
        <p className="mt-2 text-base text-[#5C4D6E]">
          Explore soft cotton period shorts, replacement pads, and complete Starter Kits. All prices are in BDT (৳) and marked as placeholders to be confirmed.
        </p>
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Filter by product category"
        className="mt-6 flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={category === 'all'}
          onClick={() => setCategory('all')}
          className={`min-h-[44px] rounded-xl px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            category === 'all'
              ? 'bg-[#68458A] text-[#FFFFFF]'
              : 'bg-[#FFFFFF] border border-[#E8DFF0] text-[#23192D] hover:border-[#68458A]/50'
          }`}
        >
          All Products
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.slug}
            onClick={() => setCategory(cat.slug)}
            className={`min-h-[44px] rounded-xl px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat.slug
                ? 'bg-[#68458A] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] border border-[#E8DFF0] text-[#23192D] hover:border-[#68458A]/50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Find Your Comfort Selector */}
      <section
        aria-labelledby="find-your-comfort-heading"
        className="mt-6 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-[#68458A]" aria-hidden="true" />
            <div>
              <h2
                id="find-your-comfort-heading"
                className="text-lg font-semibold text-[#23192D]"
              >
                Find Your Comfort
              </h2>
              <p className="text-xs text-[#5C4D6E]">
                Choose preferred colour, size, fit feel, and garment features. No personal or medical information is ever requested.
              </p>
            </div>
          </div>

          <Button variant="ghost" onClick={resetFilters}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Filters</span>
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="shop-search" className="text-xs font-semibold text-[#23192D]">
              Search
            </label>
            <div className="relative">
              <Search
                className="h-4 w-4 text-[#5C4D6E] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="shop-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Shorts, pads, kit..."
                className="w-full min-h-[44px] rounded-xl border border-[#E8DFF0] bg-[#FFF9F2] pl-9 pr-3 text-sm text-[#23192D] focus:border-[#68458A] focus:outline-none"
              />
            </div>
          </div>

          {/* Colour */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="comfort-colour" className="text-xs font-semibold text-[#23192D]">
              Colour
            </label>
            <select
              id="comfort-colour"
              value={colour}
              onChange={(e) => setColour(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E8DFF0] bg-[#FFF9F2] px-3 text-sm text-[#23192D] focus:border-[#68458A] focus:outline-none"
            >
              {FIND_YOUR_COMFORT_OPTIONS.colours.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Size */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="comfort-size" className="text-xs font-semibold text-[#23192D]">
              Size / Pack
            </label>
            <select
              id="comfort-size"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E8DFF0] bg-[#FFF9F2] px-3 text-sm text-[#23192D] focus:border-[#68458A] focus:outline-none"
            >
              {FIND_YOUR_COMFORT_OPTIONS.sizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Fit */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="comfort-fit" className="text-xs font-semibold text-[#23192D]">
              Fit Preference
            </label>
            <select
              id="comfort-fit"
              value={fit}
              onChange={(e) => setFit(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E8DFF0] bg-[#FFF9F2] px-3 text-sm text-[#23192D] focus:border-[#68458A] focus:outline-none"
            >
              {FIND_YOUR_COMFORT_OPTIONS.fits.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="shop-sort" className="text-xs font-semibold text-[#23192D]">
              Sort By
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) =>
                setSort(e.target.value as ProductQueryParams['sort'])
              }
              className="w-full min-h-[44px] rounded-xl border border-[#E8DFF0] bg-[#FFF9F2] px-3 text-sm text-[#23192D] focus:border-[#68458A] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Feature Buttons */}
        <div className="mt-4 pt-4 border-t border-[#E8DFF0]">
          <span className="text-xs font-semibold text-[#5C4D6E] mr-3">
            Filter by Feature:
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFeature('All')}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                feature === 'All'
                  ? 'bg-[#68458A] text-[#FFFFFF]'
                  : 'bg-[#FFF9F2] border border-[#E8DFF0] text-[#23192D] hover:border-[#68458A]/50'
              }`}
            >
              Any Feature
            </button>
            {FIND_YOUR_COMFORT_OPTIONS.features.map((feat) => (
              <button
                key={feat}
                type="button"
                onClick={() => setFeature(feat)}
                className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                  feature === feat
                    ? 'bg-[#68458A] text-[#FFFFFF]'
                    : 'bg-[#FFF9F2] border border-[#E8DFF0] text-[#23192D] hover:border-[#68458A]/50'
                }`}
              >
                {feat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <div className="mt-8">
        {loading ? (
          <Spinner label="Updating products..." />
        ) : error ? (
          <EmptyState
            title="Could not load products"
            description={error}
            action={<Button onClick={resetFilters}>Try Again</Button>}
          />
        ) : products.length === 0 ? (
          <EmptyState
            title="No matching items found"
            description="No products match your current colour, size, fit, or feature combination. Resetting filters shows all available essentials."
            action={<Button onClick={resetFilters}>Show All Products</Button>}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
