import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { SafeImage } from '../components/ui/SafeImage';
import { PRODUCT_MEDIA } from '../content/productMedia';
import { BRAND_CONTENT, HOME_CONTENT } from '../content/siteContent';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold text-[#68458A]">
            About {BRAND_CONTENT.name} · Bangladesh
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#23192D]">
            {HOME_CONTENT.story.heading}
          </h1>
          <div className="mt-4 space-y-4 text-base leading-relaxed text-[#5C4D6E]">
            {HOME_CONTENT.story.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p>
              We believe inclusive design is simply thoughtful design. Different people have different sensory preferences, comfort needs, and learning styles—so we build garments and visual guides that respect them without medicalising everyday care.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/shop">
              <Button variant="primary">Explore Products</Button>
            </Link>
            <Link to="/parents-caregivers">
              <Button variant="outline">Parents & Caregivers Guide</Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] aspect-[4/3]">
          <SafeImage
            src={PRODUCT_MEDIA.shortsLavender.url}
            alt={PRODUCT_MEDIA.shortsLavender.alt}
            fallbackTitle="ComfortCare Cotton Shorts"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6">
          <h2 className="text-lg font-semibold text-[#23192D]">1. Comfort</h2>
          <p className="mt-2 text-sm text-[#5C4D6E] leading-relaxed">
            Soft cotton short-pant cut, calm pastel tones, and a tag-free waistband chosen to feel gentle during long school days and rest at home.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E8DFF0] bg-[#D9EAF7]/35 p-6">
          <h2 className="text-lg font-semibold text-[#23192D]">2. Convenience</h2>
          <p className="mt-2 text-sm text-[#5C4D6E] leading-relaxed">
            The inner fabric pocket lets wearers swap a replacement pad separately without needing to undress and replace the shorts every time.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E8DFF0] bg-[#F3D4E0]/35 p-6">
          <h2 className="text-lg font-semibold text-[#23192D]">3. Accessibility</h2>
          <p className="mt-2 text-sm text-[#5C4D6E] leading-relaxed">
            Clear, plain-language visual guides and calm web navigation with zero flashing elements or medical gatekeeping.
          </p>
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-[#23192D]">
          Honesty & Information Status
        </h2>
        <p className="mt-2 text-sm text-[#5C4D6E] leading-relaxed max-w-3xl">
          While final local manufacturing and courier arrangements in Bangladesh are being completed, specific figures—such as BDT pricing, exact cotton blend percentages, garment measurements, and delivery charges—are clearly marked as <strong>to be confirmed</strong>. ComfortCare does not make medical claims or invent product certifications.
        </p>
      </section>
    </div>
  );
}
