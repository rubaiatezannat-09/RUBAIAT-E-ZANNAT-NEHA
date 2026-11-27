import { useEffect, useState } from 'react';
import { ArrowRight, Check, HelpCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { FaqAccordion } from '../components/ui/FaqAccordion';
import { ProductCard } from '../components/ui/ProductCard';
import { SafeImage } from '../components/ui/SafeImage';
import { Spinner } from '../components/ui/Spinner';
import { PRODUCT_MEDIA } from '../content/productMedia';
import { BRAND_CONTENT, FAQ_ITEMS, HOME_CONTENT } from '../content/siteContent';
import { apiClient } from '../lib/apiClient';
import { formatBdt } from '../lib/format';
import type { Product } from '../shared/types';

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiClient
      .getProducts()
      .then((list) => {
        if (active) setProducts(list);
      })
      .catch(() => {
        // Handled cleanly in UI
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const starterKit =
    products.find((p) => p.slug === 'comfortcare-starter-kit') ?? products[0];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 flex flex-col justify-center rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-7 sm:p-10">
            <p className="text-xs font-semibold tracking-wide text-[#68458A]">
              {HOME_CONTENT.hero.eyebrow}
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.15] text-[#23192D]">
              {HOME_CONTENT.hero.heading}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#5C4D6E] max-w-xl">
              {HOME_CONTENT.hero.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/product/comfortcare-starter-kit">
                <Button size="lg" variant="primary">
                  <span>{HOME_CONTENT.hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/how-it-works">
                <Button size="lg" variant="outline">
                  {HOME_CONTENT.hero.secondaryCta}
                </Button>
              </Link>
            </div>

            <p className="mt-6 text-xs text-[#5C4D6E]">
              {BRAND_CONTENT.deliveryChargeNote}
            </p>
          </div>

          <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF]">
            <SafeImage
              src={PRODUCT_MEDIA.heroStarterKit.url}
              alt={PRODUCT_MEDIA.heroStarterKit.alt}
              fallbackTitle="ComfortCare Starter Kit"
              className="h-full w-full object-cover min-h-[280px] lg:min-h-[420px]"
            />
          </div>
        </div>

        {/* 2. Four Feature Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_CONTENT.features.map((feat, idx) => {
            const bgAccents = [
              'bg-[#FFFFFF]',
              'bg-[#D9EAF7]/35',
              'bg-[#F3D4E0]/35',
              'bg-[#C8A9E8]/20',
            ];
            return (
              <div
                key={feat.title}
                className={`rounded-2xl border border-[#E8DFF0] p-5 ${bgAccents[idx % bgAccents.length]}`}
              >
                <h2 className="text-base font-semibold text-[#23192D]">
                  {feat.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5C4D6E]">
                  {feat.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Starter Kit & Catalog Collection */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#23192D]">
              Wearable Period Care Collection
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#5C4D6E]">
              Three core essentials built around Comfort, Convenience, and Accessibility.
            </p>
          </div>
          <Link
            to="/shop"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#68458A] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Open Find Your Comfort</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <Spinner label="Loading ComfortCare collection..." />
        ) : (
          <>
            {starterKit && (
              <div className="mt-6 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 overflow-hidden rounded-xl border border-[#E8DFF0] bg-[#FFF9F2] aspect-[4/3]">
                  <SafeImage
                    src={starterKit.images[0]?.url ?? PRODUCT_MEDIA.heroStarterKit.url}
                    alt={starterKit.images[0]?.altText ?? starterKit.name}
                    fallbackTitle={starterKit.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold text-[#68458A]">
                    Featured Bundle · Placeholder BDT Pricing
                  </p>
                  <h3 className="mt-1.5 text-2xl font-bold text-[#23192D]">
                    {starterKit.name}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[#5C4D6E] leading-relaxed">
                    {starterKit.description}
                  </p>
                  <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#23192D]">
                    {starterKit.whatsIncluded.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check
                          className="h-4 w-4 text-[#68458A] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <span className="text-xl font-bold tabular-nums text-[#23192D]">
                      {formatBdt(
                        starterKit.variants[0]?.priceBdt ?? 1650
                      )}{' '}
                      <span className="text-xs font-normal text-[#5C4D6E]">
                        (to be confirmed)
                      </span>
                    </span>
                    <Link to={`/product/${starterKit.slug}`}>
                      <Button variant="primary">Choose Colour & Size</Button>
                    </Link>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </section>

      {/* 4. Four-Step How It Works Preview */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#23192D]">
                How the Inner Pocket Works
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#5C4D6E]">
                Four simple, repeatable steps designed so the replacement pad changes independently of the shorts.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {HOME_CONTENT.howItWorksSteps.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-xl border border-[#E8DFF0] bg-[#FFF9F2] p-4"
                  >
                    <p className="text-xs font-bold tabular-nums text-[#68458A]">
                      Step {item.step}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-[#23192D]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5C4D6E] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/how-it-works">
                  <Button variant="secondary">Full Step-by-Step Guide</Button>
                </Link>
                <Link to="/period-education">
                  <Button variant="outline">Period Education Resources</Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="overflow-hidden rounded-xl border border-[#E8DFF0] aspect-[4/3]">
                <SafeImage
                  src={PRODUCT_MEDIA.pocketCloseup.url}
                  alt={PRODUCT_MEDIA.pocketCloseup.alt}
                  fallbackTitle="Inner Pocket Detail"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-xl border border-[#E8DFF0] aspect-[4/3]">
                <SafeImage
                  src={PRODUCT_MEDIA.visualGuide.url}
                  alt={PRODUCT_MEDIA.visualGuide.alt}
                  fallbackTitle="Visual Care Guide"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. "Care That Understands Comfort." Story Section */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-[#E8DFF0] bg-[#F3D4E0]/35 p-6 sm:p-10">
          <div className="max-w-3xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#23192D]">
              {HOME_CONTENT.story.heading}
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-[#23192D]/90">
              {HOME_CONTENT.story.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/about">
                <Button variant="primary">Read Our Story</Button>
              </Link>
              <Link to="/parents-caregivers">
                <Button variant="outline">For Parents & Caregivers</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Trust, Policies, FAQs & Support (No Invented Proof) */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#68458A]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span>Transparent Policies & Support</span>
            </div>
            <h2 className="mt-2 text-2xl font-bold text-[#23192D]">
              {HOME_CONTENT.trustSection.heading}
            </h2>
            <p className="mt-2 text-sm text-[#5C4D6E] leading-relaxed">
              {HOME_CONTENT.trustSection.description}
            </p>

            <div className="mt-6 space-y-3">
              {HOME_CONTENT.trustSection.pillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-[#E8DFF0] bg-[#FFFFFF] p-4"
                >
                  <h3 className="text-sm font-semibold text-[#23192D]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#5C4D6E]">{pillar.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
              <Link
                to="/policies/shipping"
                className="text-[#68458A] hover:underline py-1"
              >
                Shipping Policy
              </Link>
              <span aria-hidden="true" className="text-[#5C4D6E]">
                ·
              </span>
              <Link
                to="/policies/returns"
                className="text-[#68458A] hover:underline py-1"
              >
                Returns & Hygiene
              </Link>
              <span aria-hidden="true" className="text-[#5C4D6E]">
                ·
              </span>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1 text-[#68458A] hover:underline py-1"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <span>Contact Support</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="text-xl font-bold text-[#23192D] mb-4">
              Frequently Asked Questions
            </h2>
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </div>
      </section>
    </div>
  );
}
