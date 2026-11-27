import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { FaqAccordion } from '../components/ui/FaqAccordion';
import { SafeImage } from '../components/ui/SafeImage';
import { PRODUCT_MEDIA } from '../content/productMedia';
import { FAQ_ITEMS, HOME_CONTENT } from '../content/siteContent';

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold text-[#68458A]">
          Simple 4-Step Routine
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#23192D]">
          How ComfortCare Period Shorts Work
        </h1>
        <p className="mt-3 text-base text-[#5C4D6E] leading-relaxed">
          Instead of adhesives slipping or needing to change out of whole underwear every time, ComfortCare shorts feature a soft inner cotton pocket that holds a replaceable pad cleanly in place.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {HOME_CONTENT.howItWorksSteps.map((step) => (
          <article
            key={step.step}
            className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6"
          >
            <p className="text-sm font-bold tabular-nums text-[#68458A]">
              Step {step.step}
            </p>
            <h2 className="mt-1.5 text-xl font-semibold text-[#23192D]">
              {step.title}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#5C4D6E] leading-relaxed">
              {step.description}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
        <div className="overflow-hidden rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] aspect-[4/3]">
          <SafeImage
            src={PRODUCT_MEDIA.pocketCloseup.url}
            alt={PRODUCT_MEDIA.pocketCloseup.alt}
            fallbackTitle="Inner Pocket Detail"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="rounded-2xl border border-[#E8DFF0] bg-[#D9EAF7]/40 p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-[#23192D]">
            Why Replaceable Pads + Shorts Together?
          </h2>
          <ul className="mt-4 space-y-3 text-sm sm:text-base text-[#23192D]">
            <li>
              <strong>Comfort:</strong> Short-pant coverage with soft cotton feel and a smooth tag-free waistband.
            </li>
            <li>
              <strong>Convenience:</strong> Swap only the replacement pad during school or outings without changing clothes.
            </li>
            <li>
              <strong>Accessibility:</strong> Predictable visual steps and a matching pouch help keep items organised.
            </li>
          </ul>
          <p className="mt-4 text-xs text-[#5C4D6E]">
            Exact fabric blend percentages and washing instructions are to be confirmed on the final garment care label.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/product/comfortcare-starter-kit">
              <Button variant="primary">View Starter Kit</Button>
            </Link>
            <Link to="/period-education">
              <Button variant="outline">View Visual Hygiene Guide</Button>
            </Link>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-[#23192D] mb-4">
          Common Questions
        </h2>
        <FaqAccordion items={FAQ_ITEMS} />
      </section>
    </div>
  );
}
