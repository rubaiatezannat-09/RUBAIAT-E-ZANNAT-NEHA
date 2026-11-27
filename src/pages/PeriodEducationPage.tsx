import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { SafeImage } from '../components/ui/SafeImage';
import { PRODUCT_MEDIA } from '../content/productMedia';
import { EDUCATION_STEPS } from '../content/siteContent';

export function PeriodEducationPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-[#68458A]">
            Visual Menstrual Hygiene Guide
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#23192D]">
            Calm, Clear Steps for Every Period Day
          </h1>
          <p className="mt-3 text-base text-[#5C4D6E] leading-relaxed">
            This step-by-step guide is written in clear everyday language so teens, parents, and educators can follow the same predictable routine at home or at school.
          </p>
        </div>
        <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] aspect-[4/3]">
          <SafeImage
            src={PRODUCT_MEDIA.visualGuide.url}
            alt={PRODUCT_MEDIA.visualGuide.alt}
            fallbackTitle="Illustrated Period Care Guide"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* 4 Clear Visual Steps */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {EDUCATION_STEPS.map((step) => (
          <article
            key={step.number}
            className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 flex flex-col justify-between"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8A9E8]/35 text-base font-bold tabular-nums text-[#68458A]">
                {step.number}
              </div>
              <h2 className="mt-3 text-xl font-semibold text-[#23192D]">
                {step.title}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#5C4D6E] leading-relaxed">
                {step.detail}
              </p>
            </div>
            <p className="mt-4 rounded-xl bg-[#FFF9F2] border border-[#E8DFF0] p-3 text-xs sm:text-sm text-[#23192D]">
              <strong>Helpful tip:</strong> {step.tip}
            </p>
          </article>
        ))}
      </div>

      {/* Gentle Comfort Reminders */}
      <section className="mt-12 rounded-2xl border border-[#E8DFF0] bg-[#D9EAF7]/40 p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-[#23192D]">
          Sensory-Conscious Routine Reminders
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3 text-sm text-[#23192D]">
          <div className="rounded-xl bg-[#FFFFFF] border border-[#E8DFF0] p-4">
            <h3 className="font-semibold">Consistent Spot in Your Bag</h3>
            <p className="mt-1.5 text-[#5C4D6E]">
              Keep your reusable ComfortCare pouch in the same zippered compartment so items are easy to find without searching.
            </p>
          </div>
          <div className="rounded-xl bg-[#FFFFFF] border border-[#E8DFF0] p-4">
            <h3 className="font-semibold">Unscented Replacement Pads</h3>
            <p className="mt-1.5 text-[#5C4D6E]">
              ComfortCare pads are unscented for wearers who prefer zero added fragrance.
            </p>
          </div>
          <div className="rounded-xl bg-[#FFFFFF] border border-[#E8DFF0] p-4">
            <h3 className="font-semibold">Respecting Personal Pace</h3>
            <p className="mt-1.5 text-[#5C4D6E]">
              Every person&apos;s flow and comfort preferences differ. Change pads whenever it feels right for you.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/parents-caregivers">
            <Button variant="primary">Guide for Parents & Caregivers</Button>
          </Link>
          <Link to="/shop">
            <Button variant="outline">Browse Starter Kits & Pads</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
